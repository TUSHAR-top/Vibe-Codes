"""Exact 3D geometry, deterministic route validation, metrics, and distinctness."""

from __future__ import annotations

import math
from typing import Sequence

import numpy as np

from nav_agent.models import (
    AABB,
    Bounds,
    Constraints,
    Point3D,
    ValidationReport,
)

TOLERANCE = 1e-6
START_GOAL_TOL = 1e-9
SAMPLE_STEP = 0.02
MIN_DISTINCT_SEP = 1.5
MAX_WAYPOINTS = 30


def point_box_distance(p: Point3D, lo: Point3D, hi: Point3D) -> float:
    """Exact Euclidean distance from point p to axis-aligned box [lo, hi]."""
    dx = max(lo[0] - p[0], 0.0, p[0] - hi[0])
    dy = max(lo[1] - p[1], 0.0, p[1] - hi[1])
    dz = max(lo[2] - p[2], 0.0, p[2] - hi[2])
    return math.sqrt(dx * dx + dy * dy + dz * dz)


def segment_box_min_distance(a: Point3D, b: Point3D, lo: Point3D, hi: Point3D) -> float:
    """Exact analytical minimum Euclidean distance between segment [a, b] and AABB [lo, hi].

    Splits t in [0, 1] at all parameter values where p(t) = a + t*(b - a) crosses
    any slab boundary lo_i or hi_i. On each open sub-interval (t_k, t_{k+1}), every
    coordinate is strictly below lo_i, inside [lo_i, hi_i], or above hi_i, so the
    squared distance is a single smooth quadratic A*t^2 + B*t + C minimized analytically.
    """
    d = (b[0] - a[0], b[1] - a[1], b[2] - a[2])

    # Degenerate zero-length segment
    if abs(d[0]) <= 1e-15 and abs(d[1]) <= 1e-15 and abs(d[2]) <= 1e-15:
        return point_box_distance(a, lo, hi)

    breakpoints: list[float] = [0.0, 1.0]
    for axis in range(3):
        da = d[axis]
        if abs(da) > 1e-15:
            for bound in (lo[axis], hi[axis]):
                t = (bound - a[axis]) / da
                if 0.0 < t < 1.0:
                    breakpoints.append(t)

    breakpoints.sort()

    # Evaluate endpoints first
    best_dist = min(point_box_distance(a, lo, hi), point_box_distance(b, lo, hi))
    if best_dist == 0.0:
        return 0.0

    for k in range(len(breakpoints) - 1):
        t0 = breakpoints[k]
        t1 = breakpoints[k + 1]
        if t1 - t0 <= 1e-15:
            continue

        t_mid = 0.5 * (t0 + t1)
        quad_a = 0.0
        quad_b = 0.0

        for axis in range(3):
            p_mid = a[axis] + t_mid * d[axis]
            da = d[axis]
            if p_mid < lo[axis]:
                # delta = (lo - a) - da * t
                c0 = lo[axis] - a[axis]
                quad_a += da * da
                quad_b += -2.0 * da * c0
            elif p_mid > hi[axis]:
                # delta = (a - hi) + da * t
                c0 = a[axis] - hi[axis]
                quad_a += da * da
                quad_b += 2.0 * da * c0
            # else inside [lo, hi] -> contributes 0 on this sub-interval

        if quad_a > 1e-18:
            t_star = -quad_b / (2.0 * quad_a)
            if t_star < t0:
                t_star = t0
            elif t_star > t1:
                t_star = t1
            p_star: Point3D = (
                a[0] + t_star * d[0],
                a[1] + t_star * d[1],
                a[2] + t_star * d[2],
            )
            dist = point_box_distance(p_star, lo, hi)
            if dist < best_dist:
                best_dist = dist
                if best_dist == 0.0:
                    return 0.0
        else:
            # Constant distance on this sub-interval (all active axes are constant)
            p_mid_pt: Point3D = (
                a[0] + t_mid * d[0],
                a[1] + t_mid * d[1],
                a[2] + t_mid * d[2],
            )
            dist = point_box_distance(p_mid_pt, lo, hi)
            if dist < best_dist:
                best_dist = dist
                if best_dist == 0.0:
                    return 0.0

    return best_dist


def point_in_bounds(p: Point3D, bounds: Bounds, tol: float = TOLERANCE) -> bool:
    """Return True if point p is inside bounds (inclusive, with tolerance)."""
    return (
        bounds.min_pt[0] - tol <= p[0] <= bounds.max_pt[0] + tol
        and bounds.min_pt[1] - tol <= p[1] <= bounds.max_pt[1] + tol
        and bounds.min_pt[2] - tol <= p[2] <= bounds.max_pt[2] + tol
    )


def route_length(waypoints: Sequence[Point3D]) -> float:
    """Sum of Euclidean lengths of consecutive segments."""
    total = 0.0
    for i in range(len(waypoints) - 1):
        total += math.dist(waypoints[i], waypoints[i + 1])
    return total


def route_min_clearance(
    waypoints: Sequence[Point3D],
    obstacles: Sequence[AABB],
    bounds: Bounds,
) -> float:
    """Minimum Euclidean distance from any point on the route to any obstacle box.

    If obstacles is empty, returns the bounds diagonal length.
    """
    if not obstacles:
        return bounds.diagonal

    min_dist = math.inf
    for i in range(len(waypoints) - 1):
        a = waypoints[i]
        b = waypoints[i + 1]
        for obs in obstacles:
            d = segment_box_min_distance(a, b, obs.min_pt, obs.max_pt)
            if d < min_dist:
                min_dist = d
                if min_dist == 0.0:
                    return 0.0
    return min_dist


def validate_route(
    waypoints: Sequence[Sequence[float]],
    constraints: Constraints,
) -> ValidationReport:
    """Deterministically validate a candidate route against all constraints."""
    structural_errors: list[str] = []

    if not isinstance(waypoints, (list, tuple)) or len(waypoints) < 2:
        return ValidationReport(
            valid=False,
            checks={
                "obstacle_clearance": False,
                "bounds": False,
                "altitude": False,
                "distance": False,
            },
            failed_checks=["bounds"],
            structural_errors=["Route must have at least 2 waypoints."],
            length_m=0.0,
            min_clearance_m=0.0,
        )

    if len(waypoints) > MAX_WAYPOINTS:
        structural_errors.append(
            f"Route has {len(waypoints)} waypoints, exceeding max {MAX_WAYPOINTS}."
        )

    parsed: list[Point3D] = []
    for idx, wp in enumerate(waypoints):
        if not isinstance(wp, (list, tuple)) or len(wp) != 3:
            return ValidationReport(
                valid=False,
                checks={
                    "obstacle_clearance": False,
                    "bounds": False,
                    "altitude": False,
                    "distance": False,
                },
                failed_checks=["bounds"],
                structural_errors=[f"Waypoint {idx} is not a 3D coordinate."],
                length_m=0.0,
                min_clearance_m=0.0,
            )
        vals: list[float] = []
        for axis, val in enumerate(wp):
            if isinstance(val, bool) or not isinstance(val, (int, float)) or not math.isfinite(float(val)):
                return ValidationReport(
                    valid=False,
                    checks={
                        "obstacle_clearance": False,
                        "bounds": False,
                        "altitude": False,
                        "distance": False,
                    },
                    failed_checks=["bounds"],
                    structural_errors=[f"Waypoint {idx}[{axis}] is not a finite number."],
                    length_m=0.0,
                    min_clearance_m=0.0,
                )
            vals.append(float(val))
        parsed.append((vals[0], vals[1], vals[2]))

    if math.dist(parsed[0], constraints.start) > START_GOAL_TOL:
        structural_errors.append(
            f"First waypoint {parsed[0]} does not match start {constraints.start}."
        )
    if math.dist(parsed[-1], constraints.goal) > START_GOAL_TOL:
        structural_errors.append(
            f"Last waypoint {parsed[-1]} does not match goal {constraints.goal}."
        )

    bounds_ok = all(point_in_bounds(pt, constraints.bounds, TOLERANCE) for pt in parsed)
    altitude_ok = all(pt[2] <= constraints.max_altitude + TOLERANCE for pt in parsed)

    length_m = route_length(parsed)
    distance_ok = length_m <= constraints.max_distance + TOLERANCE

    blocking_ids: list[str] = []
    if not constraints.obstacles:
        min_clearance_m = constraints.bounds.diagonal
        clearance_ok = True
    else:
        min_clearance_m = math.inf
        for i in range(len(parsed) - 1):
            a = parsed[i]
            b = parsed[i + 1]
            for obs in constraints.obstacles:
                d = segment_box_min_distance(a, b, obs.min_pt, obs.max_pt)
                if d < min_clearance_m:
                    min_clearance_m = d
                if d < constraints.clearance - TOLERANCE and obs.id not in blocking_ids:
                    blocking_ids.append(obs.id)
        clearance_ok = min_clearance_m >= constraints.clearance - TOLERANCE

    checks = {
        "obstacle_clearance": clearance_ok,
        "bounds": bounds_ok,
        "altitude": altitude_ok,
        "distance": distance_ok,
    }
    failed_checks = [name for name, ok in checks.items() if not ok]
    valid = (len(failed_checks) == 0) and (len(structural_errors) == 0)

    return ValidationReport(
        valid=valid,
        checks=checks,
        failed_checks=failed_checks,
        structural_errors=structural_errors,
        length_m=length_m,
        min_clearance_m=min_clearance_m,
        blocking_obstacle_ids=blocking_ids,
    )


def sample_route(waypoints: Sequence[Point3D], step: float = SAMPLE_STEP) -> np.ndarray:
    """Sample a polyline every <= step metres (always including all waypoints)."""
    if len(waypoints) == 0:
        return np.empty((0, 3), dtype=np.float64)
    if len(waypoints) == 1:
        return np.asarray([waypoints[0]], dtype=np.float64)

    chunks: list[np.ndarray] = []
    for i in range(len(waypoints) - 1):
        a = np.asarray(waypoints[i], dtype=np.float64)
        b = np.asarray(waypoints[i + 1], dtype=np.float64)
        seg_len = float(np.linalg.norm(b - a))
        n_steps = max(1, math.ceil(seg_len / step))
        # Include start of segment; exclude end except on last segment to avoid duplicates
        t = np.linspace(0.0, 1.0, n_steps + 1, dtype=np.float64)
        if i < len(waypoints) - 2:
            t = t[:-1]
        pts = a[None, :] + t[:, None] * (b - a)[None, :]
        chunks.append(pts)

    return np.vstack(chunks)


def directed_hausdorff(pts_a: np.ndarray, pts_b: np.ndarray, chunk_size: int = 512) -> float:
    """Compute h(A, B) = max_{p in A} min_{q in B} ||p - q|| using vectorized numpy."""
    if len(pts_a) == 0 or len(pts_b) == 0:
        return 0.0

    max_min_sq = 0.0
    for start_idx in range(0, len(pts_a), chunk_size):
        chunk = pts_a[start_idx : start_idx + chunk_size]
        diff = chunk[:, None, :] - pts_b[None, :, :]
        sq_dists = np.sum(diff * diff, axis=2)
        min_sq = np.min(sq_dists, axis=1)
        chunk_max = float(np.max(min_sq))
        if chunk_max > max_min_sq:
            max_min_sq = chunk_max

    return math.sqrt(max_min_sq)


def routes_distinct(
    wp1: Sequence[Point3D],
    wp2: Sequence[Point3D],
    min_sep: float = MIN_DISTINCT_SEP,
    step: float = SAMPLE_STEP,
) -> bool:
    """Return True iff BOTH directed Hausdorff distances h(P, Q) and h(Q, P) >= min_sep."""
    pts1 = sample_route(wp1, step=step)
    pts2 = sample_route(wp2, step=step)
    h12 = directed_hausdorff(pts1, pts2)
    if h12 < min_sep:
        return False
    h21 = directed_hausdorff(pts2, pts1)
    return h21 >= min_sep
