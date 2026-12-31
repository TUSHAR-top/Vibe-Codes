"""Deterministic route ranking and greedy distinct selection."""

from __future__ import annotations

from dataclasses import replace
from typing import Sequence

from nav_agent.geometry import routes_distinct
from nav_agent.models import Route

TIE_TOLERANCE_M = 0.001
SELECTION_MIN_SEP_M = 1.6


def rank_candidates(candidates: Sequence[Route], preference: str) -> list[Route]:
    """Sort candidate routes according to preference and exact tie-break rules.

    Tie-break hierarchy:
    1. Primary metric (shortest: ascending length_m; clearance: descending min_clearance_m),
       values within 0.001 m are treated as a tie.
    2. Secondary metric (higher min_clearance_m for shortest; shorter length_m for clearance).
    3. Fewer waypoints.
    4. Lexicographic waypoint tuple order.
    """
    if not candidates:
        return []

    if preference == "shortest":
        prelim = sorted(
            candidates,
            key=lambda r: (r.length_m, -r.min_clearance_m, len(r.waypoints), tuple(r.waypoints)),
        )
    elif preference == "clearance":
        prelim = sorted(
            candidates,
            key=lambda r: (-r.min_clearance_m, r.length_m, len(r.waypoints), tuple(r.waypoints)),
        )
    else:
        raise ValueError(f"Unknown preference: {preference!r}")

    ordered: list[Route] = []
    idx = 0
    n = len(prelim)
    while idx < n:
        anchor = prelim[idx]
        group = [anchor]
        j = idx + 1
        while j < n:
            cand = prelim[j]
            if preference == "shortest":
                is_tie = (cand.length_m - anchor.length_m) <= TIE_TOLERANCE_M
            else:
                is_tie = (anchor.min_clearance_m - cand.min_clearance_m) <= TIE_TOLERANCE_M
            if not is_tie:
                break
            group.append(cand)
            j += 1

        if preference == "shortest":
            group.sort(
                key=lambda r: (-r.min_clearance_m, len(r.waypoints), tuple(r.waypoints), r.length_m)
            )
        else:
            group.sort(
                key=lambda r: (r.length_m, len(r.waypoints), tuple(r.waypoints), -r.min_clearance_m)
            )

        ordered.extend(group)
        idx = j

    return ordered


def select_distinct_routes(
    candidates: Sequence[Route],
    preference: str,
    max_routes: int = 3,
    min_sep: float = SELECTION_MIN_SEP_M,
) -> list[Route]:
    """Rank valid candidates and greedily select up to max_routes distinct routes."""
    valid_only = [c for c in candidates if c.validation.valid]
    ranked = rank_candidates(valid_only, preference)

    selected: list[Route] = []
    for cand in ranked:
        if all(routes_distinct(cand.waypoints, sel.waypoints, min_sep=min_sep) for sel in selected):
            rank_num = len(selected) + 1
            selected.append(
                replace(
                    cand,
                    id=f"R{rank_num}",
                    rank=rank_num,
                )
            )
            if len(selected) >= max_routes:
                break

    return selected
