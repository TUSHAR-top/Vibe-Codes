"""Core domain models and scene input validation."""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Any

Point3D = tuple[float, float, float]

VALID_PREFERENCES = frozenset({"shortest", "clearance"})
VALID_FAILED_CHECKS = frozenset({"obstacle_clearance", "bounds", "altitude", "distance"})


class MalformedInputError(ValueError):
    """Raised when a scene JSON file or structure violates the input contract."""


def _is_finite_number(val: Any) -> bool:
    """Return True if val is a real finite int/float (excluding bool)."""
    if isinstance(val, bool) or not isinstance(val, (int, float)):
        return False
    return math.isfinite(float(val))


def parse_point3d(raw: Any, label: str = "point") -> Point3D:
    """Parse and validate a 3D coordinate list/tuple of finite floats."""
    if not isinstance(raw, (list, tuple)) or len(raw) != 3:
        raise MalformedInputError(f"{label} must be a 3-element array of numbers.")
    coords: list[float] = []
    for idx, item in enumerate(raw):
        if not _is_finite_number(item):
            raise MalformedInputError(f"{label}[{idx}] must be a finite number.")
        coords.append(float(item))
    return (coords[0], coords[1], coords[2])


@dataclass(frozen=True)
class Bounds:
    """Axis-aligned 3D operating space bounds (inclusive)."""

    min_pt: Point3D
    max_pt: Point3D

    def __post_init__(self) -> None:
        for axis in range(3):
            if self.min_pt[axis] > self.max_pt[axis]:
                raise MalformedInputError(
                    f"Bounds min[{axis}] ({self.min_pt[axis]}) > max[{axis}] ({self.max_pt[axis]})."
                )

    @property
    def diagonal(self) -> float:
        """Euclidean diagonal length of the bounding box."""
        return math.dist(self.min_pt, self.max_pt)


@dataclass(frozen=True)
class AABB:
    """Axis-aligned bounding box obstacle."""

    id: str
    min_pt: Point3D
    max_pt: Point3D

    def __post_init__(self) -> None:
        if not self.id or not isinstance(self.id, str):
            raise MalformedInputError("Obstacle id must be a non-empty string.")
        for axis in range(3):
            if self.min_pt[axis] > self.max_pt[axis]:
                raise MalformedInputError(
                    f"Obstacle '{self.id}' min[{axis}] ({self.min_pt[axis]}) > max[{axis}] ({self.max_pt[axis]})."
                )


@dataclass(frozen=True)
class Scene:
    """Parsed and validated 3D navigation scene."""

    id: str
    bounds: Bounds
    start: Point3D
    goal: Point3D
    max_altitude: float
    max_distance: float
    clearance: float
    obstacles: tuple[AABB, ...]
    preference: str

    def to_constraints(self) -> Constraints:
        """Create initial Constraints from this Scene."""
        return Constraints(
            bounds=self.bounds,
            start=self.start,
            goal=self.goal,
            max_altitude=self.max_altitude,
            max_distance=self.max_distance,
            clearance=self.clearance,
            obstacles=list(self.obstacles),
            preference=self.preference,
        )


@dataclass
class Constraints:
    """Mutable navigation constraints maintained across an agent run or session."""

    bounds: Bounds
    start: Point3D
    goal: Point3D
    max_altitude: float
    max_distance: float
    clearance: float
    obstacles: list[AABB]
    preference: str = "shortest"

    def to_dict(self) -> dict[str, Any]:
        """Serialize constraints_applied for result JSON."""
        return {
            "start": [float(c) for c in self.start],
            "goal": [float(c) for c in self.goal],
            "max_altitude": float(self.max_altitude),
            "max_distance": float(self.max_distance),
            "clearance": float(self.clearance),
            "obstacle_ids": [obs.id for obs in self.obstacles],
        }

    def to_session_dict(self) -> dict[str, Any]:
        """Serialize full constraints including bounds and obstacle geometry for session.json."""
        return {
            "bounds": {
                "min": list(self.bounds.min_pt),
                "max": list(self.bounds.max_pt),
            },
            "start": list(self.start),
            "goal": list(self.goal),
            "max_altitude": float(self.max_altitude),
            "max_distance": float(self.max_distance),
            "clearance": float(self.clearance),
            "obstacles": [
                {"id": obs.id, "min": list(obs.min_pt), "max": list(obs.max_pt)}
                for obs in self.obstacles
            ],
            "preference": self.preference,
        }

    @classmethod
    def from_session_dict(cls, data: dict[str, Any]) -> Constraints:
        """Restore Constraints from a serialized session dict."""
        bounds_raw = data["bounds"]
        bounds = Bounds(
            min_pt=parse_point3d(bounds_raw["min"], "bounds.min"),
            max_pt=parse_point3d(bounds_raw["max"], "bounds.max"),
        )
        obstacles = [
            AABB(
                id=str(obs["id"]),
                min_pt=parse_point3d(obs["min"], "obstacle.min"),
                max_pt=parse_point3d(obs["max"], "obstacle.max"),
            )
            for obs in data["obstacles"]
        ]
        pref = str(data["preference"])
        if pref not in VALID_PREFERENCES:
            raise MalformedInputError(f"Invalid preference in session: {pref}")
        return cls(
            bounds=bounds,
            start=parse_point3d(data["start"], "start"),
            goal=parse_point3d(data["goal"], "goal"),
            max_altitude=float(data["max_altitude"]),
            max_distance=float(data["max_distance"]),
            clearance=float(data["clearance"]),
            obstacles=obstacles,
            preference=pref,
        )


@dataclass(frozen=True)
class ValidationReport:
    """Deterministic validation result for a candidate waypoint sequence."""

    valid: bool
    checks: dict[str, bool]
    failed_checks: list[str]
    structural_errors: list[str]
    length_m: float
    min_clearance_m: float
    blocking_obstacle_ids: list[str] = field(default_factory=list)


@dataclass
class Route:
    """A validated route candidate with computed metrics and optional rank."""

    id: str
    waypoints: list[Point3D]
    length_m: float
    min_clearance_m: float
    validation: ValidationReport
    rank: int = 0


@dataclass
class RejectedCandidate:
    """A candidate route rejected by the deterministic validator."""

    id: str
    waypoints: list[Point3D]
    failed_checks: list[str]
    structural_errors: list[str] = field(default_factory=list)


@dataclass(frozen=True)
class Proof:
    """Sound mathematical proof of infeasibility or shortfall."""

    code: str
    reason: str
    details: dict[str, Any] = field(default_factory=dict)


@dataclass
class TaskState:
    """Full mutable state of a single navigation request."""

    scene_id: str
    request: str
    constraints: Constraints
    attempts: int = 0
    max_attempts: int = 12
    valid_candidates: list[Route] = field(default_factory=list)
    rejected_candidates: list[RejectedCandidate] = field(default_factory=list)
    ranked_routes: list[Route] = field(default_factory=list)
    proof: Proof | None = None
    tool_retries: int = 0
    finished: bool = False
    explanation: str = ""
    _candidate_counter: int = 0
    _rejected_counter: int = 0

    def next_candidate_id(self) -> str:
        self._candidate_counter += 1
        return f"C{self._candidate_counter}"

    def next_rejected_id(self) -> str:
        self._rejected_counter += 1
        return f"X{self._rejected_counter}"


def parse_scene(data: Any) -> Scene:
    """Parse and validate raw JSON data into a Scene."""
    if not isinstance(data, dict):
        raise MalformedInputError("Scene root must be a JSON object.")

    required_keys = {
        "id",
        "bounds",
        "start",
        "goal",
        "max_altitude",
        "max_distance",
        "clearance",
        "obstacles",
        "preference",
    }
    missing = sorted(required_keys - set(data.keys()))
    if missing:
        raise MalformedInputError(f"Missing required scene keys: {', '.join(missing)}.")

    scene_id = data["id"]
    if not isinstance(scene_id, str) or not scene_id.strip():
        raise MalformedInputError("Scene 'id' must be a non-empty string.")

    bounds_raw = data["bounds"]
    if not isinstance(bounds_raw, dict) or "min" not in bounds_raw or "max" not in bounds_raw:
        raise MalformedInputError("Scene 'bounds' must be an object with 'min' and 'max'.")
    bounds = Bounds(
        min_pt=parse_point3d(bounds_raw["min"], "bounds.min"),
        max_pt=parse_point3d(bounds_raw["max"], "bounds.max"),
    )

    start = parse_point3d(data["start"], "start")
    goal = parse_point3d(data["goal"], "goal")

    for field_name in ("max_altitude", "max_distance", "clearance"):
        if not _is_finite_number(data[field_name]):
            raise MalformedInputError(f"Scene '{field_name}' must be a finite number.")

    max_altitude = float(data["max_altitude"])
    max_distance = float(data["max_distance"])
    clearance = float(data["clearance"])

    if max_distance <= 0.0:
        raise MalformedInputError(f"Scene 'max_distance' must be > 0 (got {max_distance}).")
    if clearance < 0.0:
        raise MalformedInputError(f"Scene 'clearance' must be >= 0 (got {clearance}).")

    obstacles_raw = data["obstacles"]
    if not isinstance(obstacles_raw, list):
        raise MalformedInputError("Scene 'obstacles' must be a list.")

    obstacles: list[AABB] = []
    for idx, obs_raw in enumerate(obstacles_raw):
        if not isinstance(obs_raw, dict):
            raise MalformedInputError(f"obstacles[{idx}] must be an object.")
        for key in ("id", "min", "max"):
            if key not in obs_raw:
                raise MalformedInputError(f"obstacles[{idx}] missing required key '{key}'.")
        obstacles.append(
            AABB(
                id=obs_raw["id"],
                min_pt=parse_point3d(obs_raw["min"], f"obstacles[{idx}].min"),
                max_pt=parse_point3d(obs_raw["max"], f"obstacles[{idx}].max"),
            )
        )

    preference = data["preference"]
    if not isinstance(preference, str) or preference not in VALID_PREFERENCES:
        raise MalformedInputError(
            f"Scene 'preference' must be one of {sorted(VALID_PREFERENCES)} (got {preference!r})."
        )

    return Scene(
        id=scene_id,
        bounds=bounds,
        start=start,
        goal=goal,
        max_altitude=max_altitude,
        max_distance=max_distance,
        clearance=clearance,
        obstacles=tuple(obstacles),
        preference=preference,
    )
