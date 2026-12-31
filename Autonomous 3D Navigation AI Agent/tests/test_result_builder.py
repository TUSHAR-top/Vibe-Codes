"""Unit tests for nav_agent.result_builder and schema compliance."""

from __future__ import annotations

from nav_agent.models import (
    AABB,
    Bounds,
    Constraints,
    Proof,
    RejectedCandidate,
    Route,
    TaskState,
    ValidationReport,
)
from nav_agent.result_builder import build_error_result, build_result, validate_result_dict


def _base_constraints() -> Constraints:
    return Constraints(
        bounds=Bounds((0.0, 0.0, 0.0), (10.0, 10.0, 10.0)),
        start=(1.0, 5.0, 2.0),
        goal=(9.0, 5.0, 2.0),
        max_altitude=9.0,
        max_distance=30.0,
        clearance=0.5,
        obstacles=[AABB("O1", (4.0, 3.0, 0.0), (6.0, 7.0, 5.0))],
        preference="shortest",
    )


def _valid_route(rid: str, rank: int, y: float) -> Route:
    rep = ValidationReport(
        valid=True,
        checks={"obstacle_clearance": True, "bounds": True, "altitude": True, "distance": True},
        failed_checks=[],
        structural_errors=[],
        length_m=10.5,
        min_clearance_m=0.8,
    )
    return Route(
        id=rid,
        rank=rank,
        waypoints=[(1.0, 5.0, 2.0), (5.0, y, 2.0), (9.0, 5.0, 2.0)],
        length_m=10.5,
        min_clearance_m=0.8,
        validation=rep,
    )


def test_build_ok_and_partial_and_infeasible_and_not_found() -> None:
    c = _base_constraints()

    # ok (3 routes)
    st_ok = TaskState(
        scene_id="A",
        request="Find three routes.",
        constraints=c,
        attempts=2,
        ranked_routes=[_valid_route("R1", 1, 8.0), _valid_route("R2", 2, 2.0), _valid_route("R3", 3, 9.5)],
        rejected_candidates=[
            RejectedCandidate("X1", [(1.0, 5.0, 2.0), (9.0, 5.0, 2.0)], ["obstacle_clearance"]),
            # Structural-only failure must be silently omitted from rejected_routes
            RejectedCandidate("X2", [(1.0, 5.0, 2.0)], [], ["Too few waypoints"]),
        ],
    )
    res_ok = build_result(st_ok)
    validate_result_dict(res_ok)
    assert res_ok["status"] == "ok"
    assert res_ok["recommended_route_id"] == "R1"
    assert len(res_ok["rejected_routes"]) == 1

    # partial (1 route, budget_exhausted)
    st_partial = TaskState(
        scene_id="A",
        request="Find three routes.",
        constraints=c,
        attempts=12,
        ranked_routes=[_valid_route("R1", 1, 8.0)],
    )
    res_partial = build_result(st_partial)
    validate_result_dict(res_partial)
    assert res_partial["status"] == "partial"
    assert res_partial["shortfall"]["kind"] == "budget_exhausted"

    # infeasible
    st_inf = TaskState(
        scene_id="C",
        request="Find routes.",
        constraints=c,
        attempts=1,
        proof=Proof("WALL_SEPARATES_START_GOAL", "Obstacle wall blocks the entire x=5.0 cross-section."),
    )
    res_inf = build_result(st_inf)
    validate_result_dict(res_inf)
    assert res_inf["status"] == "infeasible"
    assert res_inf["shortfall"]["kind"] == "proven"
    assert res_inf["recommended_route_id"] is None

    # not_found
    st_nf = TaskState(scene_id="A", request="Find routes.", constraints=c, attempts=12)
    res_nf = build_result(st_nf)
    validate_result_dict(res_nf)
    assert res_nf["status"] == "not_found"
    assert res_nf["shortfall"]["kind"] == "budget_exhausted"


def test_build_error_result_schema_valid() -> None:
    err = build_error_result("unknown", "bad", "MALFORMED_INPUT", "Invalid JSON")
    validate_result_dict(err)
    assert err["status"] == "error"
    assert err["constraints_applied"] is None
    assert err["preference"] is None
