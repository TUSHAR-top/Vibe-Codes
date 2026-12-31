"""Generality tests: transformed scenes + 100 random scenes with independent dense oracle."""

from __future__ import annotations

import json
import math
import random
from pathlib import Path

import numpy as np

from nav_agent.agent import run_agent
from nav_agent.llm.mock import MockLLMClient
from nav_agent.logging_utils import JsonlLogger
from nav_agent.models import AABB, Bounds, Constraints, TaskState, parse_scene
from nav_agent.result_builder import build_result, validate_result_dict
from nav_agent.tools import ToolExecutor

DATASETS_DIR = Path(__file__).resolve().parent.parent / "datasets"


def _independent_dense_verify(result: dict, constraints: Constraints) -> None:
    """Independent dense-sampling validator (0.01 m step) checking every route and metric."""
    for r in result["routes"]:
        wps = [np.asarray(p, dtype=np.float64) for p in r["waypoints"]]
        assert 2 <= len(wps) <= 30
        assert np.linalg.norm(wps[0] - np.asarray(constraints.start)) <= 1e-6
        assert np.linalg.norm(wps[-1] - np.asarray(constraints.goal)) <= 1e-6

        total_len = 0.0
        min_clr = math.inf
        for i in range(len(wps) - 1):
            a, b = wps[i], wps[i + 1]
            seg_len = float(np.linalg.norm(b - a))
            total_len += seg_len
            n = max(10, math.ceil(seg_len / 0.01))
            t = np.linspace(0.0, 1.0, n + 1)[:, None]
            pts = a[None, :] + t * (b - a)[None, :]

            # Bounds & altitude
            assert np.all(pts >= np.asarray(constraints.bounds.min_pt)[None, :] - 1e-6)
            assert np.all(pts <= np.asarray(constraints.bounds.max_pt)[None, :] + 1e-6)
            assert np.all(pts[:, 2] <= constraints.max_altitude + 1e-6)

            for obs in constraints.obstacles:
                lo = np.asarray(obs.min_pt)[None, :]
                hi = np.asarray(obs.max_pt)[None, :]
                dxyz = np.maximum(0.0, np.maximum(lo - pts, pts - hi))
                dists = np.sqrt(np.sum(dxyz * dxyz, axis=1))
                min_clr = min(min_clr, float(np.min(dists)))

        if not constraints.obstacles:
            min_clr = constraints.bounds.diagonal

        assert total_len <= constraints.max_distance + 1e-6
        assert min_clr >= constraints.clearance - 1e-5
        assert abs(total_len - r["length_m"]) <= 0.01
        assert abs(min_clr - r["min_clearance_m"]) <= 0.01


def _transform_constraints(c: Constraints, offset: tuple[float, float, float], swap_xy: bool) -> Constraints:
    def _pt(p: tuple[float, float, float]) -> tuple[float, float, float]:
        x, y, z = (p[1], p[0], p[2]) if swap_xy else p
        return (x + offset[0], y + offset[1], z + offset[2])

    return Constraints(
        bounds=Bounds(_pt(c.bounds.min_pt), _pt(c.bounds.max_pt)),
        start=_pt(c.start),
        goal=_pt(c.goal),
        max_altitude=c.max_altitude + offset[2],
        max_distance=c.max_distance,
        clearance=c.clearance,
        obstacles=[AABB(o.id, _pt(o.min_pt), _pt(o.max_pt)) for o in c.obstacles],
        preference=c.preference,
    )


def test_transformed_case_a_and_b_generality(tmp_path: Path) -> None:
    for case_file in ("case_a.json", "case_b.json"):
        with (DATASETS_DIR / case_file).open("r", encoding="utf-8") as f:
            scene = parse_scene(json.load(f))
        c_trans = _transform_constraints(scene.to_constraints(), (12.5, -4.0, 3.0), swap_xy=True)
        state = TaskState(scene_id=f"{scene.id}_trans", request="Find three routes.", constraints=c_trans)
        logger = JsonlLogger(tmp_path / f"{case_file}.jsonl")
        tools = ToolExecutor(state, DATASETS_DIR, random.Random(0), logger)
        run_agent(state, MockLLMClient(), tools, logger)
        res = build_result(state)
        validate_result_dict(res)
        assert res["status"] == "ok"
        _independent_dense_verify(res, c_trans)


def test_100_random_scenes_independent_oracle(tmp_path: Path) -> None:
    rng = random.Random(12345)
    for idx in range(100):
        obstacles: list[AABB] = []
        n_obs = rng.randint(0, 3)
        for k in range(n_obs):
            x0 = rng.uniform(2.5, 6.5)
            y0 = rng.uniform(1.0, 7.0)
            z0 = rng.uniform(0.0, 5.0)
            obstacles.append(
                AABB(
                    id=f"R{k}",
                    min_pt=(x0, y0, z0),
                    max_pt=(x0 + rng.uniform(0.5, 2.0), y0 + rng.uniform(0.5, 2.5), z0 + rng.uniform(0.5, 3.0)),
                )
            )
        c = Constraints(
            bounds=Bounds((0.0, 0.0, 0.0), (10.0, 10.0, 10.0)),
            start=(0.5, rng.uniform(1.0, 9.0), rng.uniform(1.0, 6.0)),
            goal=(9.5, rng.uniform(1.0, 9.0), rng.uniform(1.0, 6.0)),
            max_altitude=rng.uniform(6.0, 10.0),
            max_distance=35.0,
            clearance=0.4,
            obstacles=obstacles,
            preference="shortest" if idx % 2 == 0 else "clearance",
        )
        state = TaskState(scene_id=f"rand_{idx}", request="Find routes.", constraints=c)
        logger = JsonlLogger()
        tools = ToolExecutor(state, DATASETS_DIR, random.Random(idx), logger)
        run_agent(state, MockLLMClient(), tools, logger)
        res = build_result(state)
        validate_result_dict(res)
        _independent_dense_verify(res, c)
