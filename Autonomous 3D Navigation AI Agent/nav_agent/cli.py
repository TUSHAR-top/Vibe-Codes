"""Single-command CLI entry point for the Autonomous 3D Navigation AI Agent."""

from __future__ import annotations

import argparse
import json
import random
from pathlib import Path
from typing import Sequence

from nav_agent.agent import run_agent
from nav_agent.config import load_config
from nav_agent.llm import create_llm_client
from nav_agent.llm.base import LLMError
from nav_agent.logging_utils import JsonlLogger
from nav_agent.models import Constraints, MalformedInputError, TaskState, parse_scene
from nav_agent.result_builder import build_error_result, build_result
from nav_agent.session import load_session, save_session
from nav_agent.tools import ToolExecutor


def _write_json(path: Path, payload: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with path.open("w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2)


def run_cli(
    scene_path: Path,
    request: str,
    out_path: Path,
    session_path: Path | None = None,
    log_path: Path | None = None,
    seed: int = 0,
) -> dict:
    """Execute one navigation request and write a schema-valid JSON result."""
    scene_id = "unknown"
    state: TaskState | None = None
    logger = JsonlLogger(log_path) if log_path is not None else None

    try:
        if not scene_path.exists():
            raise MalformedInputError(f"Scene file not found: {scene_path}")

        try:
            with scene_path.open("r", encoding="utf-8") as f:
                raw_scene = json.load(f)
        except json.JSONDecodeError as exc:
            raise MalformedInputError(f"Invalid JSON in {scene_path}: {exc}") from exc

        if isinstance(raw_scene, dict) and isinstance(raw_scene.get("id"), str) and raw_scene["id"].strip():
            scene_id = raw_scene["id"].strip()

        scene = parse_scene(raw_scene)
        scene_id = scene.id

        session_data = load_session(session_path) if session_path is not None else None
        if session_data is not None:
            constraints = Constraints.from_session_dict(session_data["constraints"])
            scene_id = str(session_data.get("scene_id") or scene_id)
            history = list(session_data.get("history") or [])
        else:
            constraints = scene.to_constraints()
            history = []

        if logger is None:
            logs_dir = Path("logs")
            logger = JsonlLogger.for_run(logs_dir, scene_id)

        state = TaskState(
            scene_id=scene_id,
            request=request,
            constraints=constraints,
        )

        config = load_config()
        llm_client = create_llm_client(config)
        rng = random.Random(seed)
        tools = ToolExecutor(
            state=state,
            scene_dir=scene_path.parent,
            rng=rng,
            logger=logger,
        )

        run_agent(state=state, llm_client=llm_client, tools=tools, logger=logger)
        result = build_result(state)

        if session_path is not None:
            save_session(
                session_path=session_path,
                scene_id=state.scene_id,
                constraints=state.constraints,
                request=request,
                history=history,
            )

        logger.log("final", status=result["status"], recommended=result["recommended_route_id"])
        _write_json(out_path, result)
        return result

    except MalformedInputError as exc:
        err = build_error_result(
            scene_id=scene_id,
            request=request,
            code="MALFORMED_INPUT",
            message=str(exc),
        )
        _write_json(out_path, err)
        return err
    except LLMError as exc:
        err = build_error_result(
            scene_id=state.scene_id if state else scene_id,
            request=request,
            code="LLM_FAILURE",
            message=str(exc),
            attempts=state.attempts if state else 0,
            constraints_applied=state.constraints.to_dict() if state else None,
            preference=state.constraints.preference if state else None,
        )
        _write_json(out_path, err)
        return err
    except RuntimeError as exc:
        code = "TOOL_FAILURE" if "Tool '" in str(exc) else "OTHER"
        err = build_error_result(
            scene_id=state.scene_id if state else scene_id,
            request=request,
            code=code,
            message=str(exc),
            attempts=state.attempts if state else 0,
            constraints_applied=state.constraints.to_dict() if state else None,
            preference=state.constraints.preference if state else None,
        )
        _write_json(out_path, err)
        return err
    except Exception as exc:
        err = build_error_result(
            scene_id=state.scene_id if state else scene_id,
            request=request,
            code="OTHER",
            message=str(exc),
            attempts=state.attempts if state else 0,
            constraints_applied=state.constraints.to_dict() if state else None,
            preference=state.constraints.preference if state else None,
        )
        _write_json(out_path, err)
        return err


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Autonomous 3D Navigation AI Agent")
    parser.add_argument("--scene", required=True, help="Path to scene JSON file")
    parser.add_argument("--request", required=True, help="Natural-language navigation request")
    parser.add_argument("--out", required=True, help="Output result JSON file path")
    parser.add_argument("--session", required=False, default=None, help="Optional session JSON file path")
    parser.add_argument("--log", required=False, default=None, help="Optional JSONL log path")
    args = parser.parse_args(argv)

    run_cli(
        scene_path=Path(args.scene),
        request=args.request,
        out_path=Path(args.out),
        session_path=Path(args.session) if args.session else None,
        log_path=Path(args.log) if args.log else None,
    )
    return 0
