"""Sound mathematical infeasibility prover for 3D navigation constraints."""

from __future__ import annotations

import math

from nav_agent.geometry import TOLERANCE, point_box_distance, point_in_bounds
from nav_agent.models import Constraints, Point3D, Proof


def _point_2d_box_distance(pu: float, pv: float, lo_u: float, hi_u: float, lo_v: float, hi_v: float) -> float:
    """Euclidean distance from 2D point (pu, pv) to 2D rectangle [lo_u, hi_u] x [lo_v, hi_v]."""
    du = max(lo_u - pu, 0.0, pu - hi_u)
    dv = max(lo_v - pv, 0.0, pv - hi_v)
    return math.hypot(du, dv)


def _check_endpoint_valid(pt: Point3D, label: str, constraints: Constraints) -> Proof | None:
    """Verify start or goal satisfies bounds, max_altitude, and obstacle clearance."""
    if not point_in_bounds(pt, constraints.bounds, TOLERANCE):
        return Proof(
            code="START_OR_GOAL_INVALID",
            reason=f"{label} {pt} lies outside bounds {constraints.bounds.min_pt} to {constraints.bounds.max_pt}.",
            details={"endpoint": label, "point": list(pt)},
        )
    if pt[2] > constraints.max_altitude + TOLERANCE:
        return Proof(
            code="START_OR_GOAL_INVALID",
            reason=f"{label} {pt} exceeds max_altitude {constraints.max_altitude} m.",
            details={"endpoint": label, "point": list(pt), "max_altitude": constraints.max_altitude},
        )
    for obs in constraints.obstacles:
        d = point_box_distance(pt, obs.min_pt, obs.max_pt)
        if d < constraints.clearance - TOLERANCE:
            return Proof(
                code="START_OR_GOAL_INVALID",
                reason=(
                    f"{label} {pt} has clearance {d:.3f} m to obstacle '{obs.id}', "
                    f"which is below required {constraints.clearance} m."
                ),
                details={"endpoint": label, "obstacle_id": obs.id, "distance": d},
            )
    return None


def prove_infeasible(constraints: Constraints) -> Proof | None:
    """Return a sound Proof of infeasibility if one can be established, else None.

    Checks:
    1. START_OR_GOAL_INVALID: start or goal violates bounds, altitude, or clearance.
    2. DISTANCE_LIMIT: straight-line distance ||goal - start|| > max_distance.
    3. WALL_SEPARATES_START_GOAL: an obstacle's 2D cross-section on a cutting plane
       between start and goal has distance < clearance - TOLERANCE at all 4 corners
       of the allowed 2D rectangle (by convexity of distance to a box, the maximum
       over the rectangle is attained at one of its 4 corners).
    """
    for pt, label in ((constraints.start, "Start"), (constraints.goal, "Goal")):
        proof = _check_endpoint_valid(pt, label, constraints)
        if proof is not None:
            return proof

    direct_dist = math.dist(constraints.start, constraints.goal)
    if direct_dist > constraints.max_distance + TOLERANCE:
        return Proof(
            code="DISTANCE_LIMIT",
            reason=(
                f"Euclidean distance between start and goal is {direct_dist:.3f} m, "
                f"exceeding max_distance {constraints.max_distance} m."
            ),
            details={"direct_distance": direct_dist, "max_distance": constraints.max_distance},
        )

    allowed_min = constraints.bounds.min_pt
    allowed_max = (
        constraints.bounds.max_pt[0],
        constraints.bounds.max_pt[1],
        min(constraints.bounds.max_pt[2], constraints.max_altitude),
    )
    if allowed_max[2] < allowed_min[2] - TOLERANCE:
        return Proof(
            code="START_OR_GOAL_INVALID",
            reason=f"max_altitude {constraints.max_altitude} m is below bounds.min.z {allowed_min[2]} m.",
        )

    axis_names = ("x", "y", "z")
    for axis in range(3):
        s_val = constraints.start[axis]
        g_val = constraints.goal[axis]
        u, v = (i for i in range(3) if i != axis)

        corners_2d = (
            (allowed_min[u], allowed_min[v]),
            (allowed_min[u], allowed_max[v]),
            (allowed_max[u], allowed_min[v]),
            (allowed_max[u], allowed_max[v]),
        )

        for obs in constraints.obstacles:
            lo_a = obs.min_pt[axis]
            hi_a = obs.max_pt[axis]

            # Start and goal must lie on opposite sides of the slab [lo_a, hi_a]
            separated = (s_val <= lo_a and g_val >= hi_a and s_val < g_val) or (
                g_val <= lo_a and s_val >= hi_a and g_val < s_val
            )
            if not separated:
                continue

            # Pick cutting plane x0 inside [lo_a, hi_a] strictly between s_val and g_val if possible
            x0 = 0.5 * (lo_a + hi_a)
            lo_u, hi_u = obs.min_pt[u], obs.max_pt[u]
            lo_v, hi_v = obs.min_pt[v], obs.max_pt[v]

            corner_dists = [
                _point_2d_box_distance(cu, cv, lo_u, hi_u, lo_v, hi_v)
                for cu, cv in corners_2d
            ]
            max_corner_dist = max(corner_dists)

            if max_corner_dist < constraints.clearance - TOLERANCE:
                return Proof(
                    code="WALL_SEPARATES_START_GOAL",
                    reason=(
                        f"Obstacle '{obs.id}' (min={list(obs.min_pt)}, max={list(obs.max_pt)}) "
                        f"separates start and goal across {axis_names[axis]}={x0:.3f} m; "
                        f"max clearance on the allowed cross-section is {max_corner_dist:.3f} m "
                        f"< required {constraints.clearance} m."
                    ),
                    details={
                        "obstacle_id": obs.id,
                        "axis": axis_names[axis],
                        "plane": x0,
                        "max_corner_clearance": max_corner_dist,
                    },
                )

    return None
