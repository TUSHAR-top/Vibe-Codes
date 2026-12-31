"""Agentic tool-calling loop with deterministic guardrails."""

from __future__ import annotations

import json
from typing import Any

from nav_agent.llm.base import AssistantMessage, LLMClient, LLMError
from nav_agent.logging_utils import JsonlLogger
from nav_agent.models import TaskState
from nav_agent.ranking import select_distinct_routes
from nav_agent.tools import TOOL_SCHEMAS, ToolExecutor, build_deterministic_explanation

MAX_LOOP_ITERATIONS = 30
MAX_TOOL_RETRIES = 3
MAX_CONTENT_NUDGES = 2

SYSTEM_PROMPT = """You are an Autonomous 3D Navigation AI Agent.
Your job is to interpret the user's natural-language navigation request and use the provided deterministic tools to find up to 3 distinct valid 3D routes, or prove infeasibility.

Rules:
1. NEVER invent or compute coordinates, route lengths, clearances, or validity yourself. Always use the tools.
2. First, if the request modifies constraints (e.g., preference, altitude cap, distance limit, clearance, or obstacles from another case), call `update_constraints` with ONLY the changed fields.
3. Probe with `generate_routes(strategy="direct")` or run `shortest_paths` / `max_clearance` depending on preference.
4. If routes fail or no route is found, call `prove_infeasible` to check for mathematical infeasibility, or retry with other strategies (`lanes`, `shortest_paths`, `max_clearance`, `random_via`) within the 12-attempt budget.
5. Once you have 3 distinct valid routes, proven infeasibility, or exhausted attempts, call `select_and_rank` and then `finish`.
"""


def _assistant_msg_to_dict(msg: AssistantMessage) -> dict[str, Any]:
    out: dict[str, Any] = {"role": "assistant", "content": msg.content}
    if msg.tool_calls:
        out["tool_calls"] = [
            {
                "id": tc.id,
                "type": "function",
                "function": {"name": tc.name, "arguments": tc.arguments},
            }
            for tc in msg.tool_calls
        ]
    return out


def run_agent(
    state: TaskState,
    llm_client: LLMClient,
    tools: ToolExecutor,
    logger: JsonlLogger,
) -> TaskState:
    """Run the iterative LLM tool-calling loop with harness guardrails."""
    messages: list[dict[str, Any]] = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {
            "role": "user",
            "content": (
                f"Scene ID: {state.scene_id}\n"
                f"Current constraints: {json.dumps(state.constraints.to_dict())}\n"
                f"Current preference: {state.constraints.preference}\n"
                f"User request: {state.request}"
            ),
        },
    ]

    logger.log(
        "run_start",
        scene_id=state.scene_id,
        request=state.request,
        provider=getattr(llm_client, "provider_name", "unknown"),
    )

    nudges = 0
    for iteration in range(1, MAX_LOOP_ITERATIONS + 1):
        logger.log("llm_call", iteration=iteration, attempts=state.attempts)
        msg = llm_client.chat(messages, TOOL_SCHEMAS)
        logger.log(
            "llm_message",
            iteration=iteration,
            has_content=bool(msg.content),
            tool_calls=[tc.name for tc in msg.tool_calls],
        )
        messages.append(_assistant_msg_to_dict(msg))

        if not msg.tool_calls:
            nudges += 1
            if nudges > MAX_CONTENT_NUDGES:
                logger.log("guardrail", action="max_nudges_reached", iteration=iteration)
                break
            messages.append(
                {
                    "role": "user",
                    "content": "Please invoke a tool (e.g., generate_routes, prove_infeasible, select_and_rank, or finish).",
                }
            )
            continue

        nudges = 0
        for tc in msg.tool_calls:
            logger.log("tool_call", tool=tc.name, arguments=tc.arguments)

            # Parse & schema-validate tool arguments
            try:
                parsed_args = json.loads(tc.arguments) if tc.arguments else {}
            except json.JSONDecodeError as exc:
                err_payload = {"ok": False, "error": f"Malformed JSON arguments: {exc}"}
                logger.log("tool_result", tool=tc.name, result=err_payload)
                messages.append(
                    {"role": "tool", "tool_call_id": tc.id, "content": json.dumps(err_payload)}
                )
                continue

            arg_err = tools.validate_args(tc.name, parsed_args)
            if arg_err is not None:
                err_payload = {"ok": False, "error": arg_err}
                logger.log("tool_result", tool=tc.name, result=err_payload)
                messages.append(
                    {"role": "tool", "tool_call_id": tc.id, "content": json.dumps(err_payload)}
                )
                continue

            # Execute with bounded retries (up to 3) on tool exceptions
            result_payload: dict[str, Any] | None = None
            last_exc: Exception | None = None
            for attempt_idx in range(1, MAX_TOOL_RETRIES + 1):
                try:
                    result_payload = tools.execute(tc.name, parsed_args)
                    break
                except Exception as exc:
                    last_exc = exc
                    state.tool_retries += 1
                    logger.log(
                        "retry",
                        tool=tc.name,
                        retry_attempt=attempt_idx,
                        max_retries=MAX_TOOL_RETRIES,
                        error=str(exc),
                    )

            if result_payload is None:
                raise RuntimeError(
                    f"Tool '{tc.name}' failed after {MAX_TOOL_RETRIES} retries: {last_exc}"
                )

            logger.log("tool_result", tool=tc.name, result=result_payload)
            messages.append(
                {"role": "tool", "tool_call_id": tc.id, "content": json.dumps(result_payload)}
            )

            if state.finished:
                break

        if state.finished:
            break

        # Auto-finalize if budget exhausted or 3 routes + finished
        if state.attempts >= state.max_attempts and len(state.ranked_routes) < 3 and state.proof is None:
            logger.log("guardrail", action="budget_exhausted_auto_finalize", attempts=state.attempts)
            break

    state.ranked_routes = select_distinct_routes(
        state.valid_candidates, state.constraints.preference
    )
    if not state.explanation:
        state.explanation = build_deterministic_explanation(state)
    state.finished = True
    return state
