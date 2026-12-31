"""Anchor tests for nav_agent.planner and nav_agent.prover (no LLM)."""

from __future__ import annotations

import json
import random
from pathlib import Path

from nav_agent.geometry import validate_route
from nav_agent.models import Constraints, Route, parse_scene
from nav_agent.planner import generate
from nav_agent.prover import prove_infeasible
from nav_agent.ranking import select_distinct_routes

DATASETS_DIR = Path(__file__).resolve().parent.parent / "datasets"


def _load_case(name: str) -> Constraints:
    with (DATASETS_DIR / name).open("r", encoding="utf-8") as f:
        scene = parse_scene(json.load(f))
    return scene.to_constraints()


def _validate_and_select(candidates, constraints: Constraints):
    valid_routes = []
    for idx, wp in enumerate(candidates):
        rep = validate_route(wp, constraints)
        if rep.valid:
            valid_routes.append(
                Route(
                    id=f"C{idx}",
                    waypoints=[tuple(p) for p in wp],
                    length_m=rep.length_m,
                    min_clearance_m=rep.min_clearance_m,
                    validation=rep,
                )
            )
    return select_distinct_routes(valid_routes, constraints.preference)


def test_case_a_shortest_anchors() -> None:
    c = _load_case("case_a.json")
    rng = random.Random(0)
    assert prove_infeasible(c) is None
    cands = generate("shortest_paths", {}, c, rng)
    selected = _validate_and_select(cands, c)
    assert len(selected) == 3
    assert selected[0].length_m <= 10.277


def test_case_b_shortest_and_gap_anchors() -> None:
    c = _load_case("case_b.json")
    rng = random.Random(0)
    assert prove_infeasible(c) is None
    cands = generate("shortest_paths", {}, c, rng)
    cands.extend(generate("lanes", {"offset_scale": 1.0}, c, rng))
    selected = _validate_and_select(cands, c)
    assert len(selected) == 3
    # Must include the exact-touch gap route around y=2.5 (clearance ~ 0.500)
    assert any(abs(r.min_clearance_m - 0.5) <= 0.01 for r in selected)


def test_case_b_clearance_anchor() -> None:
    c = _load_case("case_b.json")
    c.preference = "clearance"
    rng = random.Random(0)
    cands = generate("max_clearance", {}, c, rng)
    selected = _validate_and_select(cands, c)
    assert len(selected) >= 1
    assert selected[0].min_clearance_m >= 2.99


def test_case_c_infeasible_wall() -> None:
    c = _load_case("case_c.json")
    proof = prove_infeasible(c)
    assert proof is not None
    assert proof.code == "WALL_SEPARATES_START_GOAL"


def test_prover_start_goal_and_distance_limit() -> None:
    c = _load_case("case_a.json")
    c_bad_start = Constraints(
        bounds=c.bounds,
        start=(5.0, 5.0, 2.0),  # inside O1
        goal=c.goal,
        max_altitude=c.max_altitude,
        max_distance=c.max_distance,
        clearance=c.clearance,
        obstacles=list(c.obstacles),
        preference="shortest",
    )
    p1 = prove_infeasible(c_bad_start)
    assert p1 is not None and p1.code == "START_OR_GOAL_INVALID"

    c_short_dist = Constraints(
        bounds=c.bounds,
        start=c.start,
        goal=c.goal,
        max_altitude=c.max_altitude,
        max_distance=5.0,  # ||goal - start|| = 8.0 > 5.0
        clearance=c.clearance,
        obstacles=list(c.obstacles),
        preference="shortest",
    )
    p2 = prove_infeasible(c_short_dist)
    assert p2 is not None and p2.code == "DISTANCE_LIMIT"
