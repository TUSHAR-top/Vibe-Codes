"""Result dictionary builder and JSON Schema Draft 2020-12 validator."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator

from nav_agent.models import VALID_FAILED_CHECKS, TaskState

SCHEMA_PATH = Path(__file__).resolve().parent.parent / "schema" / "result.schema.json"


def load_result_schema(schema_path: Path = SCHEMA_PATH) -> dict[str, Any]:
    """Load the result JSON Schema."""
    with schema_path.open("r", encoding="utf-8") as f:
        return json.load(f)


def validate_result_dict(result: dict[str, Any], schema_path: Path = SCHEMA_PATH) -> None:
    """Validate a result dictionary against Draft 2020-12 schema."""
    schema = load_result_schema(schema_path)
    validator = Draft202012Validator(schema)
    validator.validate(result)


def build_error_result(
    scene_id: str,
    request: str,
    code: str,
    message: str,
    attempts: int = 0,
    constraints_applied: dict[str, Any] | None = None,
    preference: str | None = None,
) -> dict[str, Any]:
    """Build a schema-valid error result dictionary."""
    valid_codes = {"MALFORMED_INPUT", "TOOL_FAILURE", "LLM_FAILURE", "OTHER"}
    safe_code = code if code in valid_codes else "OTHER"
    safe_scene_id = scene_id.strip() if isinstance(scene_id, str) and scene_id.strip() else "unknown"
    safe_msg = message.strip() if isinstance(message, str) and message.strip() else "Unknown error."
    safe_attempts = max(0, min(12, int(attempts)))

    result: dict[str, Any] = {
        "schema_version": "1.0",
        "scene_id": safe_scene_id,
        "request": request if isinstance(request, str) else "",
        "status": "error",
        "preference": preference if preference in {"shortest", "clearance"} else None,
        "constraints_applied": constraints_applied,
        "routes": [],
        "recommended_route_id": None,
        "attempts": safe_attempts,
        "max_attempts": 12,
        "error": {
            "code": safe_code,
            "message": safe_msg,
        },
        "explanation": f"Navigation failed with {safe_code}: {safe_msg}",
    }
    validate_result_dict(result)
    return result


def build_result(state: TaskState, schema_path: Path = SCHEMA_PATH) -> dict[str, Any]:
    """Build and schema-validate the final result JSON from TaskState."""
    routes = state.ranked_routes[:3]
    num_routes = len(routes)

    shortfall: dict[str, str] | None = None
    if num_routes == 3:
        status = "ok"
    elif 1 <= num_routes <= 2:
        status = "partial"
        if state.proof is not None:
            reason = state.proof.reason
            if len(reason) < 10:
                reason = f"Proven shortfall: {reason}"
            shortfall = {
                "kind": "proven",
                "code": state.proof.code,
                "reason": reason,
            }
        else:
            shortfall = {
                "kind": "budget_exhausted",
                "code": "SEARCH_BUDGET_EXHAUSTED",
                "reason": (
                    f"Found {num_routes} distinct valid route(s) within {state.attempts} "
                    f"of {state.max_attempts} planning attempts."
                ),
            }
    elif state.proof is not None:
        status = "infeasible"
        reason = state.proof.reason
        if len(reason) < 10:
            reason = f"Proven infeasible: {reason}"
        shortfall = {
            "kind": "proven",
            "code": state.proof.code,
            "reason": reason,
        }
    else:
        status = "not_found"
        shortfall = {
            "kind": "budget_exhausted",
            "code": "SEARCH_BUDGET_EXHAUSTED",
            "reason": (
                f"No valid route was found after {state.attempts} planning attempts "
                f"and infeasibility was not proven."
            ),
        }

    serialized_routes = []
    for r in routes:
        # Harness-enforced validity invariant
        if not r.validation.valid:
            raise ValueError(f"Attempted to emit unvalidated route {r.id} in result.")
        serialized_routes.append(
            {
                "id": r.id,
                "rank": r.rank,
                "waypoints": [[round(float(c), 6) for c in wp] for wp in r.waypoints],
                "length_m": round(r.length_m, 3),
                "min_clearance_m": round(r.min_clearance_m, 3),
                "validation": {
                    "status": "valid",
                    "checks": {
                        "obstacle_clearance": True,
                        "bounds": True,
                        "altitude": True,
                        "distance": True,
                    },
                },
            }
        )

    rejected_payload = []
    for rej in state.rejected_candidates:
        valid_failed = [fc for fc in rej.failed_checks if fc in VALID_FAILED_CHECKS]
        if not valid_failed:
            continue
        if len(rej.waypoints) < 2 or len(rej.waypoints) > 30:
            continue
        rejected_payload.append(
            {
                "id": rej.id,
                "waypoints": [[round(float(c), 6) for c in wp] for wp in rej.waypoints],
                "failed_checks": valid_failed,
            }
        )

    explanation = state.explanation.strip() if state.explanation else ""
    if not explanation:
        if routes:
            top = routes[0]
            explanation = (
                f"{top.id} is recommended ({state.constraints.preference}): "
                f"length {top.length_m:.3f} m, min clearance {top.min_clearance_m:.3f} m."
            )
        elif shortfall is not None:
            explanation = shortfall["reason"]
        else:
            explanation = "No valid route found."

    result: dict[str, Any] = {
        "schema_version": "1.0",
        "scene_id": state.scene_id,
        "request": state.request,
        "status": status,
        "preference": state.constraints.preference,
        "constraints_applied": state.constraints.to_dict(),
        "routes": serialized_routes,
        "recommended_route_id": routes[0].id if routes else None,
        "attempts": state.attempts,
        "max_attempts": 12,
        "explanation": explanation,
    }
    if rejected_payload:
        result["rejected_routes"] = rejected_payload
    if shortfall is not None:
        result["shortfall"] = shortfall

    try:
        validate_result_dict(result, schema_path=schema_path)
    except Exception as exc:
        return build_error_result(
            scene_id=state.scene_id,
            request=state.request,
            code="OTHER",
            message=f"Schema validation failed: {exc}",
            attempts=state.attempts,
            constraints_applied=state.constraints.to_dict(),
            preference=state.constraints.preference,
        )

    return result
