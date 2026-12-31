"""Tests for LLM provider switching, anti-hardcoding, and secret hygiene."""

from __future__ import annotations

import json
import re
from pathlib import Path
from types import SimpleNamespace

from nav_agent.config import load_config
from nav_agent.llm import create_llm_client
from nav_agent.llm.mock import MockLLMClient
from nav_agent.llm.ollama import OllamaClient
from nav_agent.llm.openai_compat import OpenAICompatClient
from nav_agent.result_builder import validate_result_dict

ROOT_DIR = Path(__file__).resolve().parent.parent


def test_provider_factory_switching_and_mocked_network() -> None:
    cfg_mock = load_config({"LLM_PROVIDER": "mock"})
    assert isinstance(create_llm_client(cfg_mock), MockLLMClient)

    cfg_oai = load_config(
        {
            "LLM_PROVIDER": "openai_compat",
            "LLM_BASE_URL": "https://example.invalid/v1",
            "LLM_MODEL": "test-model",
            "LLM_API_KEY": "placeholder",
        }
    )
    c_oai = create_llm_client(cfg_oai)
    assert isinstance(c_oai, OpenAICompatClient)
    assert c_oai.provider_name == "openai_compat"

    cfg_oll = load_config(
        {
            "LLM_PROVIDER": "ollama",
            "OLLAMA_BASE_URL": "http://localhost:11434/v1",
            "OLLAMA_MODEL": "qwen2.5:7b",
        }
    )
    c_oll = create_llm_client(cfg_oll)
    assert isinstance(c_oll, OllamaClient)
    assert c_oll.provider_name == "ollama"

    # Test OpenAICompatClient.chat with a mocked SDK client (no network)
    fake_tc = SimpleNamespace(
        id="tc_1",
        function=SimpleNamespace(name="get_state", arguments="{}"),
    )
    fake_resp = SimpleNamespace(
        choices=[SimpleNamespace(message=SimpleNamespace(content=None, tool_calls=[fake_tc]))]
    )

    class FakeCompletions:
        def create(self, **kwargs):
            return fake_resp

    fake_sdk = SimpleNamespace(chat=SimpleNamespace(completions=FakeCompletions()))
    client = OpenAICompatClient("https://example.invalid/v1", "m", "k", client=fake_sdk)
    msg = client.chat([{"role": "user", "content": "hi"}], [])
    assert len(msg.tool_calls) == 1
    assert msg.tool_calls[0].name == "get_state"


def test_anti_hardcoding_grep() -> None:
    nav_dir = ROOT_DIR / "nav_agent"
    forbidden = ("case_a", "case_b", "case_c")
    for py_file in nav_dir.rglob("*.py"):
        if py_file.name == "session.py":
            continue
        text = py_file.read_text(encoding="utf-8").lower()
        for token in forbidden:
            assert token not in text, f"Forbidden hardcoded token {token!r} in {py_file}"


def test_no_secrets_in_repo() -> None:
    secret_patterns = [
        re.compile(r"sk-[A-Za-z0-9]{20,}"),
        re.compile(r"gsk_[A-Za-z0-9]{20,}"),
        re.compile(r"AIza[0-9A-Za-z\-_]{20,}"),
    ]
    for path in ROOT_DIR.rglob("*"):
        if not path.is_file():
            continue
        if any(part in {".git", ".venv", "venv", "__pycache__", ".pytest_cache"} for part in path.parts):
            continue
        if path.suffix.lower() in {".pdf", ".docx", ".zip", ".pyc"}:
            continue
        content = path.read_text(encoding="utf-8", errors="ignore")
        for pat in secret_patterns:
            assert not pat.search(content), f"Potential secret found in {path}"


def test_required_results_if_present_are_schema_valid() -> None:
    results_dir = ROOT_DIR / "results"
    if not results_dir.exists():
        return
    for name in ("result_A.json", "result_B.json", "result_B_clearance.json", "result_C.json"):
        p = results_dir / name
        if p.exists():
            data = json.loads(p.read_text(encoding="utf-8"))
            validate_result_dict(data)
