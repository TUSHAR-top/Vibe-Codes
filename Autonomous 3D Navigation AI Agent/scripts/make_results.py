"""Execute the 4 required public-case runs into results/ and save logs/sample_run_case_b.jsonl."""

from __future__ import annotations

import shutil
import tempfile
from pathlib import Path

from nav_agent.cli import run_cli
from nav_agent.result_builder import validate_result_dict

ROOT_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = ROOT_DIR / "datasets"
RESULTS_DIR = ROOT_DIR / "results"
LOGS_DIR = ROOT_DIR / "logs"


def main() -> None:
    RESULTS_DIR.mkdir(parents=True, exist_ok=True)
    LOGS_DIR.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory() as tmpdir:
        tmp = Path(tmpdir)
        session_path = tmp / "session.json"
        log_a = tmp / "run_a.jsonl"
        log_b = LOGS_DIR / "sample_run_case_b.jsonl"
        if log_b.exists():
            log_b.unlink()
        log_b_clr = tmp / "run_b_clr.jsonl"
        log_c = tmp / "run_c.jsonl"

        res_a = run_cli(
            scene_path=DATASETS_DIR / "case_a.json",
            request="Find three routes and recommend the shortest.",
            out_path=RESULTS_DIR / "result_A.json",
            session_path=session_path,
            log_path=log_a,
        )
        validate_result_dict(res_a)

        res_b = run_cli(
            scene_path=DATASETS_DIR / "case_a.json",
            request="Use case B obstacles and limit altitude to 4 m.",
            out_path=RESULTS_DIR / "result_B.json",
            session_path=session_path,
            log_path=log_b,
        )
        validate_result_dict(res_b)

        res_b_clr = run_cli(
            scene_path=DATASETS_DIR / "case_a.json",
            request="Now find the route with the greatest clearance among the feasible routes.",
            out_path=RESULTS_DIR / "result_B_clearance.json",
            session_path=session_path,
            log_path=log_b_clr,
        )
        validate_result_dict(res_b_clr)

        res_c = run_cli(
            scene_path=DATASETS_DIR / "case_c.json",
            request="Find three routes and recommend the shortest.",
            out_path=RESULTS_DIR / "result_C.json",
            log_path=log_c,
        )
        validate_result_dict(res_c)

    print("Generated:")
    for name in ("result_A.json", "result_B.json", "result_B_clearance.json", "result_C.json"):
        print(f"  results/{name}")
    print("  logs/sample_run_case_b.jsonl")


if __name__ == "__main__":
    main()
