"""OpenAI tool JSON schemas and deterministic tool implementations."""

from __future__ import annotations

import json
import random
import re
from pathlib import Path
from typing import Any, Callable

from jsonschema import ValidationError, validate

from nav_agent.geometry import validate_route
from nav_agent.logging_utils import JsonlLogger
from nav_agent.models import (
    VALID_PREFERENCES,
    AABB,
    Constraints,
    Point3D,
    RejectedCandidate,
    Route,
    TaskState,
    parse_point3d,
    parse_scene,
)
from nav_agent.planner import generate as default_planner_generate
from nav_agent.prover import prove_infeasible as default_prove_infeasible
from nav_agent.ranking import select_distinct_routes
from nav_agent.session import resolve_case_file

PlannerFn = Callable[[str, dict[str, Any] | None, Constraints, random.Random], list[list[Point3D]]]

TOOL_SCHEMAS: list[dict[str, Any]] = [
    {
        "type": "function",
        "function": {
            "name": "get_state",
            "description": "Inspect current constraints, attempt budget, valid routes count, and proof status.",
            "parameters": {
                "type": "object",
                "properties": {},
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "update_constraints",
            "description": (
                "Update only the specified navigation constraints. "
                "Use obstacles_from_case (e.g. 'B') to replace only obstacles from that case file."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "preference": {"type": "string", "enum": ["shortest", "clearance"]},
                    "max_altitude": {"type": "number"},
                    "max_distance": {"type": "number", "exclusiveMinimum": 0},
                    "clearance": {"type": "number", "minimum": 0},
                    "start": {
                        "type": "array",
                        "items": {"type": "number"},
                        "minItems": 3,
                        "maxItems": 3,
                    },
                    "goal": {
                        "type": "array",
                        "items": {"type": "number"},
                        "minItems": 3,
                        "maxItems": 3,
                    },
                    "obstacles_from_case": {"type": "string", "minLength": 1},
                    "add_obstacles": {
                        "type": "array",
                        "items": {
                            "type": "object",
                            "required": ["id", "min", "max"],
                            "properties": {
                                "id": {"type": "string", "minLength": 1},
                                "min": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3},
                                "max": {"type": "array", "items": {"type": "number"}, "minItems": 3, "maxItems": 3},
                            },
                        },
                    },
                    "remove_obstacle_ids": {
                        "type": "array",
                        "items": {"type": "string", "minLength": 1},
                    },
                },
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "generate_routes",
            "description": (
                "Generate and deterministically validate candidate routes using a planner strategy. "
                "Consumes 1 planning attempt."
            ),
            "parameters": {
                "type": "object",
                "required": ["strategy"],
                "properties": {
                    "strategy": {
                        "type": "string",
                        "enum": ["direct", "shortest_paths", "lanes", "max_clearance", "random_via"],
                    },
                    "params": {"type": "object"},
                },
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "select_and_rank",
            "description": "Rank all validated candidates by current preference and select up to 3 distinct routes.",
            "parameters": {
                "type": "object",
                "properties": {},
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "prove_infeasible",
            "description": "Run the deterministic mathematical infeasibility prover on current constraints.",
            "parameters": {
                "type": "object",
                "properties": {},
                "additionalProperties": False,
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "finish",
            "description": "Finalize the navigation task once 3 distinct routes are found, infeasibility is proven, or budget is exhausted.",
            "parameters": {
                "type": "object",
                "properties": {
                    "summary": {"type": "string"},
                },
                "additionalProperties": False,
            },
        },
    },
]

_PARAM_SCHEMAS: dict[str, dict[str, Any]] = {
    item["function"]["name"]: item["function"]["parameters"] for item in TOOL_SCHEMAS
}


def build_deterministic_explanation(state: TaskState) -> str:
    """Build a deterministic explanation quoting exact computed metrics."""
    routes = state.ranked_routes
    if routes:
        top = routes[0]
        parts = [
            f"{top.id} is recommended ({state.constraints.preference} preference): "
            f"length {top.length_m:.3f} m, minimum clearance {top.min_clearance_m:.3f} m "
            f"({len(routes)} distinct valid route(s) found in {state.attempts} attempt(s))."
        ]
        if len(routes) > 1:
            others = ", ".join(
                f"{r.id}: {r.length_m:.3f} m / {r.min_clearance_m:.3f} m clearance"
                for r in routes[1:]
            )
            parts.append(f"Alternatives: {others}.")
        if state.rejected_candidates:
            parts.append(
                f"Rejected {len(state.rejected_candidates)} invalid candidate(s) "
                f"(e.g. {', '.join(state.rejected_candidates[0].failed_checks)})."
            )
        return " ".join(parts)

    if state.proof is not None:
        return state.proof.reason

    return (
        f"No valid route was found within {state.attempts}/{state.max_attempts} attempts "
        f"and infeasibility could not be proven."
    )


def _summary_numbers_consistent(summary: str, state: TaskState) -> bool:
    """Verify any numbers quoted in an LLM summary match computed metrics or constraints."""
    if not summary or not summary.strip():
        return False
    allowed_nums: set[float] = {
        float(state.attempts),
        float(state.max_attempts),
        float(len(state.ranked_routes)),
        float(state.constraints.max_altitude),
        float(state.constraints.max_distance),
        float(state.constraints.clearance),
    }
    for r in state.ranked_routes:
        allowed_nums.add(round(r.length_m, 3))
        allowed_nums.add(round(r.min_clearance_m, 3))
        allowed_nums.add(float(r.rank))

    found_tokens = re.findall(r"-?\d+(?:\.\d+)?", summary)
    for tok in found_tokens:
        val = float(tok)
        if not any(abs(val - a) <= 0.02 for a in allowed_nums):
            return False
    return True


class ToolExecutor:
    """Executes validated tool calls against TaskState."""

    def __init__(
        self,
        state: TaskState,
        scene_dir: Path,
        rng: random.Random,
        logger: JsonlLogger,
        planner_fn: PlannerFn | None = None,
    ) -> None:
        self.state = state
        self.scene_dir = scene_dir
        self.rng = rng
        self.logger = logger
        self.planner_fn = planner_fn or default_planner_generate

    def validate_args(self, name: str, args: Any) -> str | None:
        """Validate tool arguments against JSON schema; return error string or None."""
        if name not in _PARAM_SCHEMAS:
            return f"Unknown tool: {name!r}."
        if not isinstance(args, dict):
            return "Tool arguments must be a JSON object."
        try:
            validate(instance=args, schema=_PARAM_SCHEMAS[name])
        except ValidationError as exc:
            return f"Invalid arguments for {name}: {exc.message}"
        return None

    def execute(self, name: str, args: dict[str, Any]) -> dict[str, Any]:
        """Dispatch a validated tool call and return a JSON-serializable dict."""
        if name == "get_state":
            return self._get_state()
        if name == "update_constraints":
            return self._update_constraints(args)
        if name == "generate_routes":
            return self._generate_routes(args)
        if name == "select_and_rank":
            return self._select_and_rank()
        if name == "prove_infeasible":
            return self._prove_infeasible()
        if name == "finish":
            return self._finish(args)
        return {"ok": False, "error": f"Unknown tool: {name}"}

    def _get_state(self) -> dict[str, Any]:
        return {
            "ok": True,
            "scene_id": self.state.scene_id,
            "attempts_used": self.state.attempts,
            "attempts_remaining": self.state.max_attempts - self.state.attempts,
            "constraints": self.state.constraints.to_dict(),
            "preference": self.state.constraints.preference,
            "valid_candidates_count": len(self.state.valid_candidates),
            "selected_routes_count": len(self.state.ranked_routes),
            "rejected_count": len(self.state.rejected_candidates),
            "proof": self.state.proof.code if self.state.proof else None,
        }

    def _update_constraints(self, args: dict[str, Any]) -> dict[str, Any]:
        c = self.state.constraints
        changed: list[str] = []

        if "preference" in args:
            pref = args["preference"]
            if pref not in VALID_PREFERENCES:
                return {"ok": False, "error": f"Invalid preference: {pref}"}
            c.preference = pref
            changed.append("preference")

        if "max_altitude" in args:
            c.max_altitude = float(args["max_altitude"])
            changed.append("max_altitude")

        if "max_distance" in args:
            c.max_distance = float(args["max_distance"])
            changed.append("max_distance")

        if "clearance" in args:
            c.clearance = float(args["clearance"])
            changed.append("clearance")

        if "start" in args:
            c.start = parse_point3d(args["start"], "start")
            changed.append("start")

        if "goal" in args:
            c.goal = parse_point3d(args["goal"], "goal")
            changed.append("goal")

        if "obstacles_from_case" in args:
            case_path = resolve_case_file(args["obstacles_from_case"], self.scene_dir)
            with case_path.open("r", encoding="utf-8") as f:
                case_scene = parse_scene(json.load(f))
            c.obstacles = list(case_scene.obstacles)
            self.state.scene_id = case_scene.id
            changed.append("obstacles_from_case")

        if "add_obstacles" in args:
            for item in args["add_obstacles"]:
                c.obstacles.append(
                    AABB(
                        id=str(item["id"]),
                        min_pt=parse_point3d(item["min"], "obstacle.min"),
                        max_pt=parse_point3d(item["max"], "obstacle.max"),
                    )
                )
            changed.append("add_obstacles")

        if "remove_obstacle_ids" in args:
            remove_set = set(args["remove_obstacle_ids"])
            c.obstacles = [obs for obs in c.obstacles if obs.id not in remove_set]
            changed.append("remove_obstacle_ids")

        if changed:
            self.state.valid_candidates.clear()
            self.state.rejected_candidates.clear()
            self.state.ranked_routes.clear()
            self.state.proof = None

        return {
            "ok": True,
            "changed": changed,
            "scene_id": self.state.scene_id,
            "constraints": c.to_dict(),
            "preference": c.preference,
        }

    def _generate_routes(self, args: dict[str, Any]) -> dict[str, Any]:
        if self.state.attempts >= self.state.max_attempts:
            return {
                "ok": False,
                "error": f"Attempt budget exhausted ({self.state.attempts}/{self.state.max_attempts}).",
                "attempts_used": self.state.attempts,
                "attempts_remaining": 0,
            }

        strategy = args["strategy"]
        params = args.get("params") or {}
        self.state.attempts += 1

        raw_candidates = self.planner_fn(strategy, params, self.state.constraints, self.rng)

        existing_wps = {tuple(r.waypoints) for r in self.state.valid_candidates}
        newly_valid = 0
        newly_rejected = 0
        blocking_obstacles: set[str] = set()
        failure_reasons: set[str] = set()

        for raw_wp in raw_candidates:
            wp_tuples: list[Point3D] = [(float(p[0]), float(p[1]), float(p[2])) for p in raw_wp]
            rep = validate_route(wp_tuples, self.state.constraints)

            self.logger.log(
                "validation",
                attempt=self.state.attempts,
                strategy=strategy,
                valid=rep.valid,
                length_m=round(rep.length_m, 3),
                min_clearance_m=round(rep.min_clearance_m, 3),
                failed_checks=rep.failed_checks,
                structural_errors=rep.structural_errors,
            )

            if rep.valid:
                if tuple(wp_tuples) not in existing_wps:
                    existing_wps.add(tuple(wp_tuples))
                    self.state.valid_candidates.append(
                        Route(
                            id=self.state.next_candidate_id(),
                            waypoints=wp_tuples,
                            length_m=rep.length_m,
                            min_clearance_m=rep.min_clearance_m,
                            validation=rep,
                        )
                    )
                    newly_valid += 1
            else:
                newly_rejected += 1
                blocking_obstacles.update(rep.blocking_obstacle_ids)
                failure_reasons.update(rep.failed_checks)
                if rep.failed_checks:
                    self.state.rejected_candidates.append(
                        RejectedCandidate(
                            id=self.state.next_rejected_id(),
                            waypoints=wp_tuples,
                            failed_checks=list(rep.failed_checks),
                            structural_errors=list(rep.structural_errors),
                        )
                    )

        self.state.ranked_routes = select_distinct_routes(
            self.state.valid_candidates, self.state.constraints.preference
        )

        return {
            "ok": True,
            "strategy": strategy,
            "attempts_used": self.state.attempts,
            "attempts_remaining": self.state.max_attempts - self.state.attempts,
            "generated_count": len(raw_candidates),
            "newly_valid": newly_valid,
            "newly_rejected": newly_rejected,
            "failure_reasons": sorted(failure_reasons),
            "blocking_obstacles": sorted(blocking_obstacles),
            "distinct_selected_count": len(self.state.ranked_routes),
            "selected_summary": [
                {
                    "id": r.id,
                    "rank": r.rank,
                    "length_m": round(r.length_m, 3),
                    "min_clearance_m": round(r.min_clearance_m, 3),
                }
                for r in self.state.ranked_routes
            ],
        }

    def _select_and_rank(self) -> dict[str, Any]:
        self.state.ranked_routes = select_distinct_routes(
            self.state.valid_candidates, self.state.constraints.preference
        )
        return {
            "ok": True,
            "preference": self.state.constraints.preference,
            "distinct_selected_count": len(self.state.ranked_routes),
            "routes": [
                {
                    "id": r.id,
                    "rank": r.rank,
                    "length_m": round(r.length_m, 3),
                    "min_clearance_m": round(r.min_clearance_m, 3),
                }
                for r in self.state.ranked_routes
            ],
        }

    def _prove_infeasible(self) -> dict[str, Any]:
        proof = default_prove_infeasible(self.state.constraints)
        self.state.proof = proof
        if proof is not None:
            self.logger.log("proof", code=proof.code, reason=proof.reason)
            return {
                "ok": True,
                "infeasible": True,
                "code": proof.code,
                "reason": proof.reason,
            }
        return {
            "ok": True,
            "infeasible": False,
            "reason": "No mathematical infeasibility proof found.",
        }

    def _finish(self, args: dict[str, Any]) -> dict[str, Any]:
        self.state.ranked_routes = select_distinct_routes(
            self.state.valid_candidates, self.state.constraints.preference
        )
        num_routes = len(self.state.ranked_routes)
        remaining = self.state.max_attempts - self.state.attempts

        if num_routes < 3 and remaining > 0 and self.state.proof is None:
            self.logger.log(
                "guardrail",
                action="reject_premature_finish",
                routes_found=num_routes,
                attempts_remaining=remaining,
            )
            return {
                "ok": False,
                "error": (
                    f"Cannot finish yet: only {num_routes}/3 distinct valid routes found, "
                    f"{remaining} attempt(s) remaining, and no infeasibility proof exists. "
                    "Try another planner strategy or run prove_infeasible."
                ),
            }

        det_explanation = build_deterministic_explanation(self.state)
        llm_summary = str(args.get("summary") or "").strip()
        if llm_summary and _summary_numbers_consistent(llm_summary, self.state):
            self.state.explanation = f"{det_explanation} {llm_summary}"
        else:
            self.state.explanation = det_explanation

        self.state.finished = True
        self.logger.log(
            "decision_summary",
            routes_found=num_routes,
            attempts=self.state.attempts,
            proof=self.state.proof.code if self.state.proof else None,
            explanation=self.state.explanation,
        )
        return {
            "ok": True,
            "finished": True,
            "routes_found": num_routes,
            "explanation": self.state.explanation,
        }
