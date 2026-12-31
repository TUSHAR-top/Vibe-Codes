"""End-to-end offline agent, session, error handling, and guardrail tests."""

from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Any

import pytest

from nav_agent.agent import run_agent
from nav_agent.cli import main as cli_main
from nav_agent.cli import run_cli
from nav_agent.llm.base import AssistantMessage, LLMError, ToolCall
from nav_agent.llm.mock import MockLLMClient
from nav_agent.logging_utils import JsonlLogger
from nav_agent.models import AABB, Bounds, Constraints, Route, TaskState, ValidationReport, parse_scene
from nav_agent.result_builder import build_result, validate_result_dict
from nav_agent.tools import ToolExecutor

DATASETS_DIR = Path(__file__).resolve().parent.parent / "datasets"


def test_e2e_case_a_mock_llm(tmp_path: Path) -> None:
    out_path = tmp_path / "res_a.json"
    log_path = tmp_path / "run_a.jsonl"
    res = run_cli(
        scene_path=DATASETS_DIR / "case_a.json",
        request="Find three routes and recommend the shortest.",
        out_path=out_path,
        log_path=log_path,
    )
    validate_result_dict(res)
    assert res["status"] == "ok"
    assert len(res["routes"]) == 3
    assert res["routes"][0]["length_m"] <= 10.277
    assert len(res.get("rejected_routes", [])) >= 1
    assert "obstacle_clearance" in res["rejected_routes"][0]["failed_checks"]


def test_session_case_b_and_clearance(tmp_path: Path) -> None:
    session_path = tmp_path / "session.json"
    out_a = tmp_path / "res_a.json"
    out_b = tmp_path / "res_b.json"
    out_b_clr = tmp_path / "res_b_clr.json"

    res_a = run_cli(
        scene_path=DATASETS_DIR / "case_a.json",
        request="Find three routes and recommend the shortest.",
        out_path=out_a,
        session_path=session_path,
        log_path=tmp_path / "a.jsonl",
    )
    assert res_a["status"] == "ok"

    res_b = run_cli(
        scene_path=DATASETS_DIR / "case_a.json",
        request="Use case B obstacles and limit altitude to 4 m.",
        out_path=out_b,
        session_path=session_path,
        log_path=tmp_path / "b.jsonl",
    )
    validate_result_dict(res_b)
    assert res_b["status"] == "ok"
    assert res_b["scene_id"] == "B"
    assert res_b["constraints_applied"]["max_altitude"] == 4.0
    assert res_b["constraints_applied"]["max_distance"] == 30.0
    assert res_b["constraints_applied"]["clearance"] == 0.5
    assert any(abs(r["min_clearance_m"] - 0.5) <= 0.01 for r in res_b["routes"])

    res_b_clr = run_cli(
        scene_path=DATASETS_DIR / "case_a.json",
        request="Now find the route with the greatest clearance among the feasible routes.",
        out_path=out_b_clr,
        session_path=session_path,
        log_path=tmp_path / "b_clr.jsonl",
    )
    validate_result_dict(res_b_clr)
    assert res_b_clr["status"] in ("ok", "partial")
    assert res_b_clr["preference"] == "clearance"
    assert res_b_clr["constraints_applied"]["max_altitude"] == 4.0
    assert res_b_clr["constraints_applied"]["obstacle_ids"] == ["O1", "O2"]
    assert res_b_clr["routes"][0]["min_clearance_m"] >= 2.99


def test_infeasible_case_c_e2e(tmp_path: Path) -> None:
    out_c = tmp_path / "res_c.json"
    res = run_cli(
        scene_path=DATASETS_DIR / "case_c.json",
        request="Find three routes and recommend the shortest.",
        out_path=out_c,
        log_path=tmp_path / "c.jsonl",
    )
    validate_result_dict(res)
    assert res["status"] == "infeasible"
    assert res["shortfall"]["kind"] == "proven"
    assert res["shortfall"]["code"] == "WALL_SEPARATES_START_GOAL"
    assert res["routes"] == []
    assert res["recommended_route_id"] is None


def test_not_found_and_partial(tmp_path: Path) -> None:
    with (DATASETS_DIR / "case_a.json").open("r", encoding="utf-8") as f:
        scene = parse_scene(json.load(f))

    # 1. not_found via failing planner -> 12 attempts, budget_exhausted
    state_nf = TaskState(scene_id=scene.id, request="Find three routes.", constraints=scene.to_constraints())
    logger_nf = JsonlLogger(tmp_path / "nf.jsonl")
    tools_nf = ToolExecutor(
        state=state_nf,
        scene_dir=DATASETS_DIR,
        rng=random.Random(0),
        logger=logger_nf,
        planner_fn=lambda strat, params, c, rng: [],
    )
    run_agent(state_nf, MockLLMClient(), tools_nf, logger_nf)
    res_nf = build_result(state_nf)
    validate_result_dict(res_nf)
    assert res_nf["status"] == "not_found"
    assert res_nf["attempts"] == 12
    assert res_nf["shortfall"]["kind"] == "budget_exhausted"

    # 2. partial: narrow corridor allowing only 1 distinct route
    narrow_c = Constraints(
        bounds=Bounds((0.0, 0.0, 0.0), (10.0, 2.0, 2.0)),
        start=(1.0, 1.0, 1.0),
        goal=(9.0, 1.0, 1.0),
        max_altitude=2.0,
        max_distance=30.0,
        clearance=0.5,
        obstacles=[],
        preference="shortest",
    )
    state_p = TaskState(scene_id="narrow", request="Find three routes.", constraints=narrow_c)
    logger_p = JsonlLogger(tmp_path / "p.jsonl")
    tools_p = ToolExecutor(
        state=state_p,
        scene_dir=DATASETS_DIR,
        rng=random.Random(0),
        logger=logger_p,
    )
    run_agent(state_p, MockLLMClient(), tools_p, logger_p)
    res_p = build_result(state_p)
    validate_result_dict(res_p)
    assert res_p["status"] == "partial"
    assert 1 <= len(res_p["routes"]) <= 2
    assert res_p["shortfall"]["kind"] == "budget_exhausted"


def test_malformed_inputs_exit_0_and_schema_valid(tmp_path: Path) -> None:
    # Broken JSON
    broken = tmp_path / "broken.json"
    broken.write_text("{bad json", encoding="utf-8")
    out1 = tmp_path / "out1.json"
    rc1 = cli_main(["--scene", str(broken), "--request", "go", "--out", str(out1)])
    assert rc1 == 0
    r1 = json.loads(out1.read_text(encoding="utf-8"))
    validate_result_dict(r1)
    assert r1["status"] == "error"
    assert r1["error"]["code"] == "MALFORMED_INPUT"

    # Missing keys
    missing = tmp_path / "missing.json"
    missing.write_text(json.dumps({"id": "M"}), encoding="utf-8")
    out2 = tmp_path / "out2.json"
    rc2 = cli_main(["--scene", str(missing), "--request", "go", "--out", str(out2)])
    assert rc2 == 0
    r2 = json.loads(out2.read_text(encoding="utf-8"))
    validate_result_dict(r2)
    assert r2["error"]["code"] == "MALFORMED_INPUT"

    # min > max
    bad_box = json.loads((DATASETS_DIR / "case_a.json").read_text(encoding="utf-8"))
    bad_box["bounds"]["min"] = [11, 0, 0]
    bad_box_path = tmp_path / "bad_box.json"
    bad_box_path.write_text(json.dumps(bad_box), encoding="utf-8")
    out3 = tmp_path / "out3.json"
    rc3 = cli_main(["--scene", str(bad_box_path), "--request", "go", "--out", str(out3)])
    assert rc3 == 0
    r3 = json.loads(out3.read_text(encoding="utf-8"))
    validate_result_dict(r3)
    assert r3["error"]["code"] == "MALFORMED_INPUT"

    # Missing file
    out4 = tmp_path / "out4.json"
    rc4 = cli_main(["--scene", str(tmp_path / "nope.json"), "--request", "go", "--out", str(out4)])
    assert rc4 == 0
    r4 = json.loads(out4.read_text(encoding="utf-8"))
    validate_result_dict(r4)
    assert r4["error"]["code"] == "MALFORMED_INPUT"


def test_simulated_tool_failure_and_llm_failure_and_arg_recovery(tmp_path: Path) -> None:
    with (DATASETS_DIR / "case_a.json").open("r", encoding="utf-8") as f:
        scene = parse_scene(json.load(f))

    # 1. Tool raises 2x then succeeds -> succeeds with 2 logged retries
    calls = {"n": 0}

    def flaky_planner(strat, params, c, rng):
        calls["n"] += 1
        if calls["n"] <= 2:
            raise OSError("transient glitch")
        from nav_agent.planner import generate
        return generate(strat, params, c, rng)

    state1 = TaskState(scene_id=scene.id, request="Find three routes.", constraints=scene.to_constraints())
    logger1 = JsonlLogger(tmp_path / "flaky.jsonl")
    tools1 = ToolExecutor(state1, DATASETS_DIR, random.Random(0), logger1, planner_fn=flaky_planner)
    run_agent(state1, MockLLMClient(), tools1, logger1)
    assert state1.tool_retries == 2
    assert len(state1.ranked_routes) == 3

    # 2. Tool raises 4x -> TOOL_FAILURE
    def always_fail(strat, params, c, rng):
        raise OSError("permanent glitch")

    state2 = TaskState(scene_id=scene.id, request="Find three routes.", constraints=scene.to_constraints())
    logger2 = JsonlLogger(tmp_path / "fail.jsonl")
    tools2 = ToolExecutor(state2, DATASETS_DIR, random.Random(0), logger2, planner_fn=always_fail)
    try:
        run_agent(state2, MockLLMClient(), tools2, logger2)
        assert False, "Expected RuntimeError on 3 consecutive tool failures"
    except RuntimeError as exc:
        assert "failed after 3 retries" in str(exc)

    # 3. LLM malformed tool-arg recovery + LLM_FAILURE
    class BadArgThenGoodLLM:
        provider_name = "mock"

        def __init__(self) -> None:
            self.step = 0

        def chat(self, messages: list[dict[str, Any]], tools: list[dict[str, Any]]) -> AssistantMessage:
            self.step += 1
            if self.step == 1:
                return AssistantMessage(tool_calls=[ToolCall("t1", "generate_routes", "{bad json")])
            if self.step == 2:
                return AssistantMessage(tool_calls=[ToolCall("t2", "generate_routes", '{"strategy": "shortest_paths"}')])
            return AssistantMessage(tool_calls=[ToolCall("t3", "finish", "{}")])

    state3 = TaskState(scene_id=scene.id, request="Find three routes.", constraints=scene.to_constraints())
    logger3 = JsonlLogger(tmp_path / "badarg.jsonl")
    tools3 = ToolExecutor(state3, DATASETS_DIR, random.Random(0), logger3)
    run_agent(state3, BadArgThenGoodLLM(), tools3, logger3)
    assert len(state3.ranked_routes) == 3

    class FailingLLM:
        provider_name = "mock"

        def chat(self, messages, tools):
            raise LLMError("429 rate limit")

    state4 = TaskState(scene_id=scene.id, request="Find three routes.", constraints=scene.to_constraints())
    logger4 = JsonlLogger(tmp_path / "llmfail.jsonl")
    tools4 = ToolExecutor(state4, DATASETS_DIR, random.Random(0), logger4)
    try:
        run_agent(state4, FailingLLM(), tools4, logger4)
        assert False, "Expected LLMError"
    except LLMError:
        pass


def test_guardrails_attempts_early_finish_and_unvalidated_routes(tmp_path: Path) -> None:
    with (DATASETS_DIR / "case_a.json").open("r", encoding="utf-8") as f:
        scene = parse_scene(json.load(f))
    state = TaskState(scene_id=scene.id, request="Find three routes.", constraints=scene.to_constraints())
    logger = JsonlLogger(tmp_path / "guard.jsonl")
    tools = ToolExecutor(state, DATASETS_DIR, random.Random(0), logger)

    # Cannot finish early when 0 routes and attempts remain
    early = tools.execute("finish", {})
    assert early["ok"] is False
    assert state.finished is False

    # Cannot exceed 12 attempts
    for _ in range(12):
        res = tools.execute("generate_routes", {"strategy": "direct"})
        assert res["ok"] is True
    over = tools.execute("generate_routes", {"strategy": "direct"})
    assert over["ok"] is False
    assert state.attempts == 12

    # Cannot inject unvalidated route into result_builder
    bad_rep = ValidationReport(
        valid=False,
        checks={"obstacle_clearance": False, "bounds": True, "altitude": True, "distance": True},
        failed_checks=["obstacle_clearance"],
        structural_errors=[],
        length_m=8.0,
        min_clearance_m=0.0,
    )
    state.ranked_routes = [Route("R1", [(1.0, 5.0, 2.0), (9.0, 5.0, 2.0)], 8.0, 0.0, bad_rep, rank=1)]
    with pytest.raises(ValueError, match="unvalidated route"):
        build_result(state)
