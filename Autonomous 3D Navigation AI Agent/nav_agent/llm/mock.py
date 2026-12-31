"""Deterministic scripted mock LLM client for 100% offline testing."""

from __future__ import annotations

import json
import re
from typing import Any

from nav_agent.llm.base import AssistantMessage, ToolCall


def _parse_constraint_updates(request_text: str) -> dict[str, Any]:
    """Extract constraint modifications from natural-language request text."""
    updates: dict[str, Any] = {}
    low = request_text.lower()

    # Case reference: e.g. "Use case B obstacles"
    m_case = re.search(r"\bcase\s+([a-z0-9]+)\b", low)
    if m_case and any(w in low for w in ("use ", "obstacle", "from case", "switch")):
        updates["obstacles_from_case"] = m_case.group(1).upper()

    # Altitude limit: e.g. "limit altitude to 4 m" or "max altitude 4.5"
    m_alt = re.search(r"(?:altitude(?:\s+cap)?(?:\s+to)?|max_altitude)\s*(?:to|of|=|:)?\s*(\d+(?:\.\d+)?)", low)
    if m_alt:
        updates["max_altitude"] = float(m_alt.group(1))

    # Distance limit
    m_dist = re.search(r"(?:distance(?:\s+limit)?(?:\s+to)?|max_distance)\s*(?:to|of|=|:)?\s*(\d+(?:\.\d+)?)", low)
    if m_dist:
        updates["max_distance"] = float(m_dist.group(1))

    # Clearance
    m_clr = re.search(r"clearance\s*(?:to|of|=|:)?\s*(\d+(?:\.\d+)?)", low)
    if m_clr and "greatest clearance" not in low:
        updates["clearance"] = float(m_clr.group(1))

    # Preference
    if "greatest clearance" in low or "max clearance" in low or "maximum clearance" in low:
        updates["preference"] = "clearance"
    elif "shortest" in low:
        updates["preference"] = "shortest"

    return updates


class MockLLMClient:
    """Deterministic scripted LLM that emits real OpenAI-style ToolCall objects."""

    provider_name = "mock"

    def __init__(self) -> None:
        self._call_counter = 0

    def _next_id(self) -> str:
        self._call_counter += 1
        return f"mock_tc_{self._call_counter}"

    def _tc(self, name: str, args: dict[str, Any]) -> AssistantMessage:
        return AssistantMessage(
            content=None,
            tool_calls=[ToolCall(id=self._next_id(), name=name, arguments=json.dumps(args))],
        )

    def chat(
        self,
        messages: list[dict[str, Any]],
        tools: list[dict[str, Any]],
    ) -> AssistantMessage:
        # Inspect user request and tool history
        user_request = ""
        tool_history: list[tuple[str, dict[str, Any]]] = []
        id_to_name: dict[str, str] = {}

        for msg in messages:
            role = msg.get("role")
            if role == "user" and not user_request:
                user_request = str(msg.get("content") or "")
            elif role == "assistant" and msg.get("tool_calls"):
                for tc in msg["tool_calls"]:
                    fn = tc.get("function", {})
                    id_to_name[tc["id"]] = fn.get("name", "")
            elif role == "tool":
                tname = id_to_name.get(msg.get("tool_call_id", ""), "")
                try:
                    payload = json.loads(msg.get("content") or "{}")
                except json.JSONDecodeError:
                    payload = {}
                tool_history.append((tname, payload))

        called_names = [name for name, _ in tool_history]

        # Step 1: Apply constraint updates if requested and not yet applied
        if "update_constraints" not in called_names:
            updates = _parse_constraint_updates(user_request)
            if updates:
                return self._tc("update_constraints", updates)

        # Check latest state from tool results
        last_gen = [p for n, p in tool_history if n == "generate_routes"]
        selected_count = last_gen[-1].get("distinct_selected_count", 0) if last_gen else 0
        attempts_remaining = last_gen[-1].get("attempts_remaining", 12) if last_gen else 12
        last_proof = [p for n, p in tool_history if n == "prove_infeasible"]
        is_proven = bool(last_proof and last_proof[-1].get("infeasible"))

        # Determine preference
        req_updates = _parse_constraint_updates(user_request)
        pref = req_updates.get("preference", "shortest")
        # Also check update_constraints result if available
        for n, p in tool_history:
            if n == "update_constraints" and p.get("ok"):
                pref = p.get("preference", pref)

        if is_proven:
            return self._tc("finish", {})

        if selected_count >= 3 or attempts_remaining <= 0:
            if called_names and called_names[-1] != "select_and_rank":
                return self._tc("select_and_rank", {})
            return self._tc("finish", {})

        # Step 2: Probe direct route first
        if len(last_gen) == 0:
            return self._tc("generate_routes", {"strategy": "direct"})

        # Step 3: If direct failed, check prove_infeasible once
        if len(last_gen) == 1 and "prove_infeasible" not in called_names:
            if last_gen[0].get("newly_valid", 0) == 0:
                return self._tc("prove_infeasible", {})

        # Step 4: Main strategy based on preference, then fallback strategies
        strategies_tried = []
        for msg in messages:
            if msg.get("role") == "assistant" and msg.get("tool_calls"):
                for tc in msg["tool_calls"]:
                    fn = tc.get("function", {})
                    if fn.get("name") == "generate_routes":
                        try:
                            a = json.loads(fn.get("arguments") or "{}")
                            strategies_tried.append((a.get("strategy"), a.get("params")))
                        except json.JSONDecodeError:
                            pass

        primary = "max_clearance" if pref == "clearance" else "shortest_paths"
        plan_sequence: list[tuple[str, dict[str, Any]]] = [
            (primary, {}),
            ("lanes", {"offset_scale": 1.0}),
            ("lanes", {"offset_scale": 2.0}),
            ("max_clearance" if primary != "max_clearance" else "shortest_paths", {}),
            ("random_via", {"num_candidates": 8}),
            ("random_via", {"num_candidates": 12}),
        ]

        for strat, params in plan_sequence:
            if (strat, params) not in strategies_tried:
                return self._tc("generate_routes", {"strategy": strat, "params": params})

        # Keep trying random_via until budget exhausted or 3 routes found
        return self._tc("generate_routes", {"strategy": "random_via", "params": {"num_candidates": 10}})
