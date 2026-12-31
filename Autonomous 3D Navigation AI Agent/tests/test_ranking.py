"""Unit tests for nav_agent.ranking."""

from __future__ import annotations

from nav_agent.models import Route, ValidationReport
from nav_agent.ranking import rank_candidates, select_distinct_routes


def _make_route(
    rid: str,
    waypoints: list[tuple[float, float, float]],
    length_m: float,
    min_clearance_m: float,
) -> Route:
    rep = ValidationReport(
        valid=True,
        checks={"obstacle_clearance": True, "bounds": True, "altitude": True, "distance": True},
        failed_checks=[],
        structural_errors=[],
        length_m=length_m,
        min_clearance_m=min_clearance_m,
    )
    return Route(
        id=rid,
        waypoints=waypoints,
        length_m=length_m,
        min_clearance_m=min_clearance_m,
        validation=rep,
    )


def test_tie_break_shortest() -> None:
    # Primary within 0.001 m -> higher clearance wins, then fewer waypoints, then lexicographic
    r_a = _make_route("A", [(0.0, 0.0, 0.0), (5.0, 0.0, 0.0), (10.0, 0.0, 0.0)], 10.0004, 1.0)
    r_b = _make_route("B", [(0.0, 0.0, 0.0), (5.0, 2.0, 0.0), (10.0, 0.0, 0.0)], 10.0008, 1.5)
    r_c = _make_route("C", [(0.0, 0.0, 0.0), (10.0, 0.0, 0.0)], 10.0009, 1.5)
    ranked = rank_candidates([r_a, r_b, r_c], "shortest")
    assert [r.id for r in ranked] == ["C", "B", "A"]


def test_tie_break_clearance() -> None:
    # Primary within 0.001 m -> shorter length wins, then fewer waypoints, then lexicographic
    r_a = _make_route("A", [(0.0, 0.0, 0.0), (5.0, 1.0, 0.0), (10.0, 0.0, 0.0)], 12.0, 2.0008)
    r_b = _make_route("B", [(0.0, 0.0, 0.0), (5.0, 2.0, 0.0), (10.0, 0.0, 0.0)], 11.5, 2.0002)
    ranked = rank_candidates([r_a, r_b], "clearance")
    assert [r.id for r in ranked] == ["B", "A"]


def test_greedy_distinct_selection_rejects_wiggle() -> None:
    r1 = _make_route("C1", [(0.0, 5.0, 2.0), (5.0, 8.0, 2.0), (10.0, 5.0, 2.0)], 11.0, 1.0)
    # Wiggle within 0.5 m of r1 -> must be skipped
    r_wiggle = _make_route("C2", [(0.0, 5.0, 2.0), (5.0, 8.4, 2.0), (10.0, 5.0, 2.0)], 11.5, 1.1)
    # Far route > 1.6 m away -> must be selected as R2
    r_far = _make_route("C3", [(0.0, 5.0, 2.0), (5.0, 2.0, 2.0), (10.0, 5.0, 2.0)], 12.0, 0.9)

    selected = select_distinct_routes([r1, r_wiggle, r_far], "shortest")
    assert len(selected) == 2
    assert [r.id for r in selected] == ["R1", "R2"]
    assert selected[0].waypoints == r1.waypoints
    assert selected[1].waypoints == r_far.waypoints
