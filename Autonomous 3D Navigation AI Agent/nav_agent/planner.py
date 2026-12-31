"""Deterministic multi-strategy 3D route generator and polyline shortcutter."""

from __future__ import annotations

import heapq
import math
import random
from typing import Sequence

from nav_agent.geometry import (
    MAX_WAYPOINTS,
    TOLERANCE,
    point_box_distance,
    point_in_bounds,
    segment_box_min_distance,
)
from nav_agent.models import AABB, Constraints, Point3D

EXCLUSION_RADIUS_M = 1.75


def _min_point_clearance(p: Point3D, obstacles: Sequence[AABB], bounds_diag: float) -> float:
    if not obstacles:
        return bounds_diag
    return min(point_box_distance(p, obs.min_pt, obs.max_pt) for obs in obstacles)


def _min_segment_clearance(
    a: Point3D,
    b: Point3D,
    obstacles: Sequence[AABB],
    bounds_diag: float,
) -> float:
    if not obstacles:
        return bounds_diag
    best = math.inf
    for obs in obstacles:
        d = segment_box_min_distance(a, b, obs.min_pt, obs.max_pt)
        if d < best:
            best = d
            if best == 0.0:
                return 0.0
    return best


def _sample_polyline_points(waypoints: Sequence[Point3D], step: float = 0.25) -> list[Point3D]:
    pts: list[Point3D] = []
    for i in range(len(waypoints) - 1):
        a, b = waypoints[i], waypoints[i + 1]
        seg_len = math.dist(a, b)
        n = max(1, math.ceil(seg_len / step))
        for k in range(n + 1):
            t = k / n
            pts.append(
                (
                    a[0] + t * (b[0] - a[0]),
                    a[1] + t * (b[1] - a[1]),
                    a[2] + t * (b[2] - a[2]),
                )
            )
    return pts


def _is_near_blocked_routes(
    p: Point3D,
    blocked_points: Sequence[Point3D],
    start: Point3D,
    goal: Point3D,
    radius: float = EXCLUSION_RADIUS_M,
) -> bool:
    """Return True if p is within radius of a previous route's interior (away from start/goal)."""
    if not blocked_points:
        return False
    if math.dist(p, start) <= radius or math.dist(p, goal) <= radius:
        return False
    r_sq = radius * radius
    for bp in blocked_points:
        dx = p[0] - bp[0]
        dy = p[1] - bp[1]
        dz = p[2] - bp[2]
        if dx * dx + dy * dy + dz * dz < r_sq:
            return True
    return False


def _dedupe_sorted(vals: list[float], lo: float, hi: float, eps: float = 1e-4) -> list[float]:
    filtered = sorted(v for v in vals if lo - 1e-9 <= v <= hi + 1e-9)
    clamped = [min(hi, max(lo, v)) for v in filtered]
    out: list[float] = []
    for v in clamped:
        if not out or abs(v - out[-1]) > eps:
            out.append(v)
    return out


def _build_adaptive_lattice(constraints: Constraints) -> tuple[list[float], list[float], list[float]]:
    """Build a compact adaptive 3D grid from start, goal, bounds, and obstacle faces."""
    lo = constraints.bounds.min_pt
    hi = (
        constraints.bounds.max_pt[0],
        constraints.bounds.max_pt[1],
        min(constraints.bounds.max_pt[2], constraints.max_altitude),
    )
    c = constraints.clearance
    axes: list[list[float]] = []

    for axis in range(3):
        anchors: list[float] = [
            lo[axis],
            hi[axis],
            constraints.start[axis],
            constraints.goal[axis],
        ]
        extras: list[float] = [0.5 * (lo[axis] + hi[axis])]

        face_vals = [lo[axis], hi[axis]]
        for obs in constraints.obstacles:
            o_lo = obs.min_pt[axis]
            o_hi = obs.max_pt[axis]
            face_vals.extend((o_lo, o_hi))
            for offset in (c, c + 1.0):
                extras.append(o_lo - offset)
                extras.append(o_hi + offset)

        # Exact midpoints between adjacent obstacle faces / bounds (crucial for exact-touch gaps)
        sorted_faces = sorted(set(face_vals))
        for idx_f in range(len(sorted_faces) - 1):
            v1, v2 = sorted_faces[idx_f], sorted_faces[idx_f + 1]
            if 0.05 <= v2 - v1 <= 6.0:
                anchors.append(0.5 * (v1 + v2))

        kept = _dedupe_sorted(anchors, lo[axis], hi[axis])
        for v in _dedupe_sorted(extras, lo[axis], hi[axis]):
            if len(kept) >= 13:
                break
            if all(abs(v - k) >= 0.45 for k in kept):
                kept.append(v)
        kept.sort()
        axes.append(kept)

    return axes[0], axes[1], axes[2]


def shortcut_polyline(
    waypoints: Sequence[Point3D],
    constraints: Constraints,
    min_req_clearance: float,
) -> list[Point3D]:
    """Greedy string-pulling shortcutting preserving segment clearance >= min_req_clearance."""
    if len(waypoints) <= 2:
        return list(waypoints)

    diag = constraints.bounds.diagonal
    pts = list(waypoints)
    out: list[Point3D] = [pts[0]]
    i = 0
    n = len(pts)

    while i < n - 1:
        next_idx = i + 1
        for j in range(n - 1, i + 1, -1):
            if _min_segment_clearance(pts[i], pts[j], constraints.obstacles, diag) >= min_req_clearance:
                next_idx = j
                break
        out.append(pts[next_idx])
        i = next_idx

    # Ensure waypoint count <= MAX_WAYPOINTS
    while len(out) > MAX_WAYPOINTS:
        # Remove the interior point whose removal preserves clearance or causes least detour
        removed = False
        for k in range(1, len(out) - 1):
            if _min_segment_clearance(out[k - 1], out[k + 1], constraints.obstacles, diag) >= min_req_clearance:
                out.pop(k)
                removed = True
                break
        if not removed:
            break

    return out


def _astar_shortest(
    xs: list[float],
    ys: list[float],
    zs: list[float],
    constraints: Constraints,
    blocked_points: Sequence[Point3D],
) -> list[Point3D] | None:
    """3D A* on the adaptive lattice minimizing Euclidean path length."""
    start = constraints.start
    goal = constraints.goal
    diag = constraints.bounds.diagonal
    req_clear = constraints.clearance - TOLERANCE

    if _min_point_clearance(start, constraints.obstacles, diag) < req_clear:
        return None
    if _min_point_clearance(goal, constraints.obstacles, diag) < req_clear:
        return None

    # Map start and goal to their exact indices in xs, ys, zs
    def _idx(val: float, arr: list[float]) -> int:
        return min(range(len(arr)), key=lambda i: abs(arr[i] - val))

    s_idx = (_idx(start[0], xs), _idx(start[1], ys), _idx(start[2], zs))
    g_idx = (_idx(goal[0], xs), _idx(goal[1], ys), _idx(goal[2], zs))

    def _coord(idx: tuple[int, int, int]) -> Point3D:
        return (xs[idx[0]], ys[idx[1]], zs[idx[2]])

    nx, ny, nz = len(xs), len(ys), len(zs)
    valid_node_cache: dict[tuple[int, int, int], bool] = {}

    def _node_ok(idx: tuple[int, int, int]) -> bool:
        if idx in valid_node_cache:
            return valid_node_cache[idx]
        pt = _coord(idx)
        ok = (
            _min_point_clearance(pt, constraints.obstacles, diag) >= req_clear
            and not _is_near_blocked_routes(pt, blocked_points, start, goal)
        )
        valid_node_cache[idx] = ok
        return ok

    valid_node_cache[s_idx] = True
    valid_node_cache[g_idx] = True

    g_score: dict[tuple[int, int, int], float] = {s_idx: 0.0}
    came_from: dict[tuple[int, int, int], tuple[int, int, int]] = {}
    open_heap: list[tuple[float, tuple[int, int, int]]] = [(math.dist(start, goal), s_idx)]
    closed: set[tuple[int, int, int]] = set()

    neighbors_offsets = [
        (dx, dy, dz)
        for dx in (-1, 0, 1)
        for dy in (-1, 0, 1)
        for dz in (-1, 0, 1)
        if not (dx == 0 and dy == 0 and dz == 0)
    ]

    while open_heap:
        _, curr = heapq.heappop(open_heap)
        if curr == g_idx:
            path = [_coord(curr)]
            while curr in came_from:
                curr = came_from[curr]
                path.append(_coord(curr))
            path.reverse()
            path[0] = start
            path[-1] = goal
            return shortcut_polyline(path, constraints, req_clear)

        if curr in closed:
            continue
        closed.add(curr)
        curr_pt = _coord(curr)
        curr_g = g_score[curr]

        for dx, dy, dz in neighbors_offsets:
            ni, nj, nk = curr[0] + dx, curr[1] + dy, curr[2] + dz
            if not (0 <= ni < nx and 0 <= nj < ny and 0 <= nk < nz):
                continue
            nxt = (ni, nj, nk)
            if nxt in closed or not _node_ok(nxt):
                continue
            nxt_pt = _coord(nxt)
            mid_pt: Point3D = (
                0.5 * (curr_pt[0] + nxt_pt[0]),
                0.5 * (curr_pt[1] + nxt_pt[1]),
                0.5 * (curr_pt[2] + nxt_pt[2]),
            )
            if _is_near_blocked_routes(mid_pt, blocked_points, start, goal):
                continue
            if _min_segment_clearance(curr_pt, nxt_pt, constraints.obstacles, diag) < req_clear:
                continue

            tentative_g = curr_g + math.dist(curr_pt, nxt_pt)
            if tentative_g < g_score.get(nxt, math.inf):
                g_score[nxt] = tentative_g
                came_from[nxt] = curr
                f_score = tentative_g + math.dist(nxt_pt, goal)
                heapq.heappush(open_heap, (f_score, nxt))

    return None


def _max_clearance_dijkstra(
    xs: list[float],
    ys: list[float],
    zs: list[float],
    constraints: Constraints,
    blocked_points: Sequence[Point3D],
) -> list[Point3D] | None:
    """Bottleneck (maximin) Dijkstra maximizing minimum segment clearance."""
    start = constraints.start
    goal = constraints.goal
    diag = constraints.bounds.diagonal
    req_clear = constraints.clearance - TOLERANCE

    if _min_point_clearance(start, constraints.obstacles, diag) < req_clear:
        return None
    if _min_point_clearance(goal, constraints.obstacles, diag) < req_clear:
        return None

    def _idx(val: float, arr: list[float]) -> int:
        return min(range(len(arr)), key=lambda i: abs(arr[i] - val))

    s_idx = (_idx(start[0], xs), _idx(start[1], ys), _idx(start[2], zs))
    g_idx = (_idx(goal[0], xs), _idx(goal[1], ys), _idx(goal[2], zs))

    def _coord(idx: tuple[int, int, int]) -> Point3D:
        return (xs[idx[0]], ys[idx[1]], zs[idx[2]])

    nx, ny, nz = len(xs), len(ys), len(zs)
    start_clear = _min_point_clearance(start, constraints.obstacles, diag)
    # State: (-bottleneck_clearance, length, idx)
    best: dict[tuple[int, int, int], tuple[float, float]] = {s_idx: (start_clear, 0.0)}
    came_from: dict[tuple[int, int, int], tuple[int, int, int]] = {}
    pq: list[tuple[float, float, tuple[int, int, int]]] = [(-start_clear, 0.0, s_idx)]
    closed: set[tuple[int, int, int]] = set()

    neighbors_offsets = [
        (dx, dy, dz)
        for dx in (-1, 0, 1)
        for dy in (-1, 0, 1)
        for dz in (-1, 0, 1)
        if not (dx == 0 and dy == 0 and dz == 0)
    ]

    while pq:
        neg_b, dist_so_far, curr = heapq.heappop(pq)
        bottleneck = -neg_b
        if curr == g_idx:
            path = [_coord(curr)]
            while curr in came_from:
                curr = came_from[curr]
                path.append(_coord(curr))
            path.reverse()
            path[0] = start
            path[-1] = goal
            return shortcut_polyline(path, constraints, max(req_clear, bottleneck - TOLERANCE))

        if curr in closed:
            continue
        closed.add(curr)
        curr_pt = _coord(curr)

        for dx, dy, dz in neighbors_offsets:
            ni, nj, nk = curr[0] + dx, curr[1] + dy, curr[2] + dz
            if not (0 <= ni < nx and 0 <= nj < ny and 0 <= nk < nz):
                continue
            nxt = (ni, nj, nk)
            if nxt in closed:
                continue
            nxt_pt = _coord(nxt)
            if nxt != g_idx and _is_near_blocked_routes(nxt_pt, blocked_points, start, goal):
                continue

            edge_clear = _min_segment_clearance(curr_pt, nxt_pt, constraints.obstacles, diag)
            if edge_clear < req_clear:
                continue

            new_b = min(bottleneck, edge_clear)
            new_len = dist_so_far + math.dist(curr_pt, nxt_pt)
            prev_b, prev_len = best.get(nxt, (-1.0, math.inf))
            if new_b > prev_b + 1e-9 or (abs(new_b - prev_b) <= 1e-9 and new_len < prev_len - 1e-9):
                best[nxt] = (new_b, new_len)
                came_from[nxt] = curr
                heapq.heappush(pq, (-new_b, new_len, nxt))

    return None


def _generate_lanes(constraints: Constraints, offset_scale: float = 1.0) -> list[list[Point3D]]:
    """Structured axis-aligned detour lanes around the obstacle bounding box."""
    start = constraints.start
    goal = constraints.goal
    lo = constraints.bounds.min_pt
    hi = (
        constraints.bounds.max_pt[0],
        constraints.bounds.max_pt[1],
        min(constraints.bounds.max_pt[2], constraints.max_altitude),
    )

    if not constraints.obstacles:
        return [[start, goal]]

    obs_min = [min(o.min_pt[a] for o in constraints.obstacles) for a in range(3)]
    obs_max = [max(o.max_pt[a] for o in constraints.obstacles) for a in range(3)]
    pad = (constraints.clearance + 0.25) * offset_scale

    candidates: list[list[Point3D]] = []
    # +y, -y, far +y, far -y, +z, -z
    y_hi = min(hi[1], obs_max[1] + pad)
    y_lo = max(lo[1], obs_min[1] - pad)
    z_hi = min(hi[2], obs_max[2] + pad)
    z_lo = max(lo[2], obs_min[2] - pad)

    lane_targets = [
        (y_hi, start[2], goal[2]),
        (y_lo, start[2], goal[2]),
        (hi[1], start[2], goal[2]),
        (lo[1], start[2], goal[2]),
    ]
    x_entry = max(lo[0], obs_min[0] - pad)
    x_exit = min(hi[0], obs_max[0] + pad)

    for ty, sz, gz in lane_targets:
        wp = [start, (x_entry, ty, sz), (x_exit, ty, gz), goal]
        if all(point_in_bounds(p, constraints.bounds, TOLERANCE) and p[2] <= constraints.max_altitude + TOLERANCE for p in wp):
            candidates.append(wp)

    for tz in (z_hi, z_lo, hi[2]):
        wp = [start, (x_entry, start[1], tz), (x_exit, goal[1], tz), goal]
        if all(point_in_bounds(p, constraints.bounds, TOLERANCE) and p[2] <= constraints.max_altitude + TOLERANCE for p in wp):
            candidates.append(wp)

    return candidates


def _generate_random_via(
    constraints: Constraints,
    rng: random.Random,
    num_candidates: int = 8,
) -> list[list[Point3D]]:
    """Seeded 1-2 via-point detours for retry diversity."""
    lo = constraints.bounds.min_pt
    hi = (
        constraints.bounds.max_pt[0],
        constraints.bounds.max_pt[1],
        min(constraints.bounds.max_pt[2], constraints.max_altitude),
    )
    if hi[2] < lo[2]:
        return []

    out: list[list[Point3D]] = []
    for i in range(num_candidates):
        if i % 2 == 0:
            v1 = (
                rng.uniform(lo[0], hi[0]),
                rng.uniform(lo[1], hi[1]),
                rng.uniform(lo[2], hi[2]),
            )
            out.append([constraints.start, v1, constraints.goal])
        else:
            v1 = (
                rng.uniform(lo[0], hi[0]),
                rng.uniform(lo[1], hi[1]),
                rng.uniform(lo[2], hi[2]),
            )
            v2 = (
                rng.uniform(lo[0], hi[0]),
                rng.uniform(lo[1], hi[1]),
                rng.uniform(lo[2], hi[2]),
            )
            out.append([constraints.start, v1, v2, constraints.goal])
    return out


def generate(
    strategy: str,
    params: dict | None,
    constraints: Constraints,
    rng: random.Random,
) -> list[list[Point3D]]:
    """Generate candidate routes using the specified deterministic strategy."""
    params = params or {}

    if strategy == "direct":
        return [[constraints.start, constraints.goal]]

    if strategy == "shortest_paths":
        xs, ys, zs = _build_adaptive_lattice(constraints)
        results: list[list[Point3D]] = []
        blocked: list[Point3D] = []
        for _ in range(3):
            path = _astar_shortest(xs, ys, zs, constraints, blocked)
            if path is None:
                break
            results.append(path)
            blocked.extend(_sample_polyline_points(path))
        return results

    if strategy == "max_clearance":
        xs, ys, zs = _build_adaptive_lattice(constraints)
        results = []
        blocked = []
        for _ in range(3):
            path = _max_clearance_dijkstra(xs, ys, zs, constraints, blocked)
            if path is None:
                break
            results.append(path)
            blocked.extend(_sample_polyline_points(path))
        return results

    if strategy == "lanes":
        offset_scale = float(params.get("offset_scale", 1.0))
        return _generate_lanes(constraints, offset_scale=offset_scale)

    if strategy == "random_via":
        num = int(params.get("num_candidates", 8))
        return _generate_random_via(constraints, rng, num_candidates=num)

    raise ValueError(f"Unknown planner strategy: {strategy!r}")
