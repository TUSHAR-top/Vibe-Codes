"""Unit tests for nav_agent.geometry and nav_agent.models."""

from __future__ import annotations

import math
import random

import numpy as np

from nav_agent.geometry import (
    point_box_distance,
    route_min_clearance,
    routes_distinct,
    sample_route,
    segment_box_min_distance,
    validate_route,
)
from nav_agent.models import AABB, Bounds, Constraints


def _case_b_constraints() -> Constraints:
    return Constraints(
        bounds=Bounds((0.0, 0.0, 0.0), (10.0, 10.0, 10.0)),
        start=(1.0, 5.0, 2.0),
        goal=(9.0, 5.0, 2.0),
        max_altitude=4.0,
        max_distance=30.0,
        clearance=0.5,
        obstacles=[
            AABB("O1", (4.0, 3.0, 0.0), (6.0, 7.0, 5.0)),
            AABB("O2", (4.0, 0.0, 0.0), (6.0, 2.0, 9.0)),
        ],
        preference="shortest",
    )


def test_point_box_distance_cases() -> None:
    lo = (4.0, 3.0, 0.0)
    hi = (6.0, 7.0, 5.0)
    # Inside box
    assert point_box_distance((5.0, 5.0, 2.0), lo, hi) == 0.0
    # On face
    assert point_box_distance((4.0, 5.0, 2.0), lo, hi) == 0.0
    # Outside single face
    assert math.isclose(point_box_distance((3.5, 5.0, 2.0), lo, hi), 0.5)
    # Outside corner
    assert math.isclose(point_box_distance((3.0, 2.0, 6.0), lo, hi), math.sqrt(3.0))


def test_segment_box_min_distance_vs_dense_oracle_500() -> None:
    rng = random.Random(42)
    for _ in range(500):
        c1 = [rng.uniform(-5.0, 15.0) for _ in range(3)]
        c2 = [rng.uniform(-5.0, 15.0) for _ in range(3)]
        lo = (min(c1[0], c2[0]), min(c1[1], c2[1]), min(c1[2], c2[2]))
        hi = (max(c1[0], c2[0]), max(c1[1], c2[1]), max(c1[2], c2[2]))
        a = (rng.uniform(-5.0, 15.0), rng.uniform(-5.0, 15.0), rng.uniform(-5.0, 15.0))
        b = (rng.uniform(-5.0, 15.0), rng.uniform(-5.0, 15.0), rng.uniform(-5.0, 15.0))

        exact = segment_box_min_distance(a, b, lo, hi)

        seg_len = math.dist(a, b)
        n = max(100, math.ceil(seg_len / 0.001))
        t = np.linspace(0.0, 1.0, n + 1)[:, None]
        pts = np.asarray(a)[None, :] + t * (np.asarray(b) - np.asarray(a))[None, :]
        lo_arr = np.asarray(lo)[None, :]
        hi_arr = np.asarray(hi)[None, :]
        dxyz = np.maximum(0.0, np.maximum(lo_arr - pts, pts - hi_arr))
        oracle = float(np.min(np.sqrt(np.sum(dxyz * dxyz, axis=1))))

        # Exact analytical distance must never exceed dense oracle (up to float eps)
        # and must be within 0.001 m of dense oracle.
        assert exact <= oracle + 1e-9
        assert abs(exact - oracle) <= 0.001 + 1e-9


def test_exact_touch_gap_case_b_valid() -> None:
    c = _case_b_constraints()
    gap_route = [(1.0, 5.0, 2.0), (3.0, 2.5, 2.0), (7.0, 2.5, 2.0), (9.0, 5.0, 2.0)]
    rep = validate_route(gap_route, c)
    assert rep.valid is True
    assert math.isclose(rep.min_clearance_m, 0.5, abs_tol=1e-9)
    assert math.isclose(rep.length_m, 10.403, abs_tol=0.001)


def test_corner_cut_trap_case_b_rejected() -> None:
    c = _case_b_constraints()
    # First segment (1,5,2)->(4,2.5,2) cuts the corner of O1 with clearance ~0.384 m
    seg_dist = segment_box_min_distance((1.0, 5.0, 2.0), (4.0, 2.5, 2.0), c.obstacles[0].min_pt, c.obstacles[0].max_pt)
    assert math.isclose(seg_dist, 0.3841106398, abs_tol=1e-6)

    trap_route = [(1.0, 5.0, 2.0), (4.0, 2.5, 2.0), (6.0, 2.5, 2.0), (9.0, 5.0, 2.0)]
    rep = validate_route(trap_route, c)
    assert rep.valid is False
    assert "obstacle_clearance" in rep.failed_checks
    assert math.isclose(rep.min_clearance_m, 0.3841106398, abs_tol=1e-6)


def test_tolerance_1e6() -> None:
    c = _case_b_constraints()
    # Inside 1e-6 tolerance -> valid
    almost_touch = [
        (1.0, 5.0, 2.0),
        (3.0, 2.5 + 5e-7, 2.0),
        (7.0, 2.5 + 5e-7, 2.0),
        (9.0, 5.0, 2.0),
    ]
    assert validate_route(almost_touch, c).valid is True

    # Beyond 1e-6 tolerance -> invalid (O2 is at y=2.0, so y=2.5 - 2e-6 is 0.499998 from O2)
    too_close = [
        (1.0, 5.0, 2.0),
        (3.0, 2.5 - 2e-6, 2.0),
        (7.0, 2.5 - 2e-6, 2.0),
        (9.0, 5.0, 2.0),
    ]
    rep = validate_route(too_close, c)
    assert rep.valid is False
    assert "obstacle_clearance" in rep.failed_checks


def test_bounds_altitude_distance_and_structural_checks() -> None:
    c = _case_b_constraints()

    # Bounds violation
    rep_bounds = validate_route([(1.0, 5.0, 2.0), (-0.1, 5.0, 2.0), (9.0, 5.0, 2.0)], c)
    assert not rep_bounds.valid
    assert "bounds" in rep_bounds.failed_checks

    # Altitude violation
    rep_alt = validate_route([(1.0, 5.0, 2.0), (5.0, 8.0, 4.1), (9.0, 5.0, 2.0)], c)
    assert not rep_alt.valid
    assert "altitude" in rep_alt.failed_checks

    # Distance violation
    rep_dist = validate_route(
        [(1.0, 5.0, 2.0), (1.0, 9.5, 2.0), (9.0, 9.5, 2.0), (1.0, 9.5, 2.0), (9.0, 9.5, 2.0), (9.0, 5.0, 2.0)],
        c,
    )
    assert not rep_dist.valid
    assert "distance" in rep_dist.failed_checks

    # Start/goal mismatch
    rep_sg = validate_route([(1.0, 5.1, 2.0), (9.0, 5.0, 2.0)], c)
    assert not rep_sg.valid
    assert len(rep_sg.structural_errors) > 0

    # Waypoint cap > 30
    many_wps = [(1.0, 5.0, 2.0)] + [(1.0 + i * 0.2, 8.5, 2.0) for i in range(30)] + [(9.0, 5.0, 2.0)]
    rep_cap = validate_route(many_wps, c)
    assert not rep_cap.valid
    assert len(rep_cap.structural_errors) > 0

    # Too few waypoints
    assert not validate_route([(1.0, 5.0, 2.0)], c).valid

    # NaN coordinate
    assert not validate_route([(1.0, 5.0, 2.0), (float("nan"), 8.0, 2.0), (9.0, 5.0, 2.0)], c).valid


def test_empty_obstacles_clearance_is_bounds_diagonal() -> None:
    bounds = Bounds((0.0, 0.0, 0.0), (3.0, 4.0, 0.0))
    c = Constraints(
        bounds=bounds,
        start=(0.0, 0.0, 0.0),
        goal=(3.0, 4.0, 0.0),
        max_altitude=10.0,
        max_distance=20.0,
        clearance=0.5,
        obstacles=[],
        preference="shortest",
    )
    rep = validate_route([c.start, c.goal], c)
    assert rep.valid
    assert math.isclose(rep.min_clearance_m, 5.0)
    assert math.isclose(route_min_clearance([c.start, c.goal], [], bounds), 5.0)


def test_sampling_and_distinctness_basic() -> None:
    r1 = [(1.0, 5.0, 2.0), (3.4, 7.6, 2.0), (6.6, 7.6, 2.0), (9.0, 5.0, 2.0)]
    r2 = [(1.0, 5.0, 2.0), (3.4, 2.2, 2.0), (6.6, 2.2, 2.0), (9.0, 5.0, 2.0)]
    pts = sample_route(r1)
    assert pts.shape[1] == 3
    assert routes_distinct(r1, r2)
