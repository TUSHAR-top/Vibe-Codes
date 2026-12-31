# Autonomous 3D Navigation AI Agent

An autonomous 3D route-planning and feasibility-verification agent that pairs **natural-language constraint interpretation via LLM tool calling** with **100% deterministic 3D geometry, path planning, ranking, and mathematical infeasibility proving**.

- **Schema-Validated Output:** Every run emits JSON validated against JSON Schema Draft 2020-12 ([`schema/result.schema.json`](schema/result.schema.json)).
- **Zero Hardcoding of Public Cases:** All routes, clearances, lengths, and infeasibility proofs are computed dynamically from the input scene JSON (enforced by automated anti-hardcoding checks).
- **Graceful Exit Guarantee:** `run.py` returns exit code `0` on all handled runs—including `ok`, `partial`, `infeasible`, `not_found`, and `error` (`MALFORMED_INPUT`, `TOOL_FAILURE`, `LLM_FAILURE`, `OTHER`).
- **100% Offline Test Suite:** Full unit, end-to-end, generality (100 random scenes + independent dense oracle), and hygiene tests run offline via `python -m pytest -q`.
- **Single-Env-Var Provider Switching:** Switch between `openai_compat` (Google AI Studio, Groq, Cerebras, Mistral, OpenRouter, GitHub Models, OpenAI), local `ollama`, or deterministic `mock` via `LLM_PROVIDER` in `.env` with zero code changes.

---

## Architecture & Agent Workflow

```mermaid
flowchart TD
    CLI["run.py / nav_agent/cli.py"] --> Session["nav_agent/session.py\n(load/save session.json & resolve case refs)"]
    Session --> Agent["nav_agent/agent.py\n(tool-calling loop & guardrails)"]
    Agent <--> LLM["nav_agent/llm/\n(openai_compat | ollama | mock)"]
    Agent --> Tools["nav_agent/tools.py\n(JSON-schema validated tool dispatcher)"]

    Tools --> Update["update_constraints\n(selective field/obstacle updates)"]
    Tools --> Planner["generate_routes -> planner.py\n(direct, shortest_paths, lanes, max_clearance, random_via)"]
    Planner --> Geometry["geometry.py\n(exact segment-to-AABB validator)"]
    Tools --> Prover["prove_infeasible -> prover.py\n(3 sound infeasibility conditions)"]
    Tools --> Ranking["select_and_rank -> ranking.py\n(tie-breaks & 1.6 m distinctness)"]
    Tools --> Finish["finish -> result_builder.py + logging_utils.py\n(Draft 2020-12 JSON & JSONL audit log)"]
```

### Separation of Concerns

| Responsibility | Handled By | What It Decides / Computes |
| :--- | :--- | :--- |
| **Natural-Language Interpretation & Control** | LLM (`openai_compat` / `ollama` / `mock`) | Parses user intent into `update_constraints` deltas (preference, altitude, distance, clearance, `obstacles_from_case`), selects planner strategies (`direct`, `shortest_paths`, `lanes`, `max_clearance`, `random_via`), invokes `prove_infeasible`, and calls `select_and_rank` / `finish`. |
| **3D Geometry, Planning & Verification** | Deterministic Python (`nav_agent/`) | Computes exact segment-to-AABB distances, validates every candidate route, proves mathematical infeasibility, ranks/filters distinct routes, enforces attempt/retry budgets, and builds schema-valid JSON outputs. **The LLM never computes coordinates, lengths, clearances, or validity.** |

---

## Technical Approach & Key Engineering Decisions

### 1. Exact 3D Geometry (`nav_agent/geometry.py`)
- **Analytical Piecewise-Quadratic Segment-to-AABB Distance:** Instead of inflating obstacle boxes (which turns sharp box corners into squared-off corners and distorts clearance near edges), `segment_box_min_distance` splits the segment parameter $t \in [0, 1]$ at every slab boundary ($lo_i, hi_i$) across $x, y, z$. On each open sub-interval, the squared Euclidean distance to the AABB is a single smooth quadratic $A t^2 + B t + C$ minimized analytically.
- **Exact-Touch Corridor Preservation:** This preserves rounded corner clearances and accurately validates exact-touch corridors (e.g., Case B's `y = 2.5` gap between `O1` and `O2`, which has exact clearance `0.500 m`) within `TOLERANCE = 1e-6` m, while rejecting corner-cutting traps (such as `(1,5,2) -> (4,2.5,2)` which clips `O1` at `~0.384 m`).

### 2. Adaptive Multi-Strategy Planner (`nav_agent/planner.py`)
- **Five Deterministic Strategies:**
  - `direct`: Straight-line `[start, goal]` probe.
  - `shortest_paths`: 3D A* on an adaptive lattice, iteratively excluding interior points within `EXCLUSION_RADIUS_M = 1.75` m of previously found routes to discover up to 3 distinct shortest paths.
  - `max_clearance`: Bottleneck (maximin) Dijkstra maximizing minimum segment clearance along the path.
  - `lanes`: Structured axis-aligned detour lanes (`+y`, `-y`, far `±y`, `±z`) around the combined obstacle bounding box.
  - `random_via`: Seeded 1- to 2-waypoint random detours for retry diversity.
- **Adaptive Lattice Construction (`_build_adaptive_lattice`):** Builds compact per-axis coordinate sets (capped at 13 points per axis for extras) from `bounds`, `start`, `goal`, obstacle faces, circumscribed corner offsets (`o_lo - c`, `o_hi + c`, and `±(c + 1.0)`), and **exact midpoints between adjacent obstacle faces/bounds** (essential for threading tight gaps like Case B).
- **Clearance-Preserving Polyline Shortcutting (`shortcut_polyline`):** Greedy string-pulling removes redundant lattice waypoints while verifying every shortcut segment maintains clearance $\ge$ `min_req_clearance` and respecting `MAX_WAYPOINTS = 30`.

### 3. Sound Infeasibility Prover (`nav_agent/prover.py`)
- **Three Provable Conditions:**
  1. `START_OR_GOAL_INVALID`: Start or goal violates `bounds`, `max_altitude`, or `clearance` (or `max_altitude < bounds.min.z`).
  2. `DISTANCE_LIMIT`: Straight-line Euclidean distance $\|goal - start\| > max\_distance + 10^{-6}$.
  3. `WALL_SEPARATES_START_GOAL`: An obstacle separates `start` and `goal` along an axis and, on the 2D allowed cross-section rectangle (clipped by `max_altitude`), the maximum distance to the obstacle's 2D projection across all 4 rectangle corners is $< clearance - 10^{-6}$ (sound by convexity of distance to a box).
- **Honesty Rule:** `status` is set to `"infeasible"` **only** when `prove_infeasible` returns a mathematical `Proof`; otherwise, if 0 valid routes are found within the budget, `status` is `"not_found"` with `shortfall.kind = "budget_exhausted"`.

### 4. Guardrails & Reliability (`nav_agent/agent.py`, `nav_agent/tools.py`, `nav_agent/result_builder.py`)
- **12-Attempt Budget:** Each `generate_routes` call consumes 1 attempt (`max_attempts = 12`). Once exhausted, further `generate_routes` calls are rejected and the loop auto-finalizes.
- **3-Retry Tool Failure Cap:** Exceptions inside `tools.execute` are retried up to `MAX_TOOL_RETRIES = 3` times without consuming a planning attempt; 3 consecutive failures raise `RuntimeError` and emit a schema-valid `TOOL_FAILURE` error result.
- **JSON-Schema Argument Validation:** Every tool call is parsed and validated against `TOOL_SCHEMAS` before execution; malformed JSON or invalid arguments return structured error payloads to the LLM for self-correction (up to `MAX_LOOP_ITERATIONS = 30` and `MAX_CONTENT_NUDGES = 2`).
- **Premature-Finish Blocking:** `finish` is rejected if `< 3` distinct valid routes exist, attempts remain, and no infeasibility proof has been established.
- **Zero Unvalidated Route Emission:** `build_result` raises `ValueError` if any route in `ranked_routes` lacks `validation.valid == True`, and `_summary_numbers_consistent` strips/overrides LLM summaries if any quoted number diverges from computed metrics.

---

## Project Structure

```text
.
├── run.py                          # Thin CLI entry point (returns exit code 0 on handled runs)
├── requirements.txt                # Python dependencies (openai, jsonschema, python-dotenv, numpy, pytest)
├── pytest.ini                      # Pytest configuration
├── .env.example                    # Template for LLM_PROVIDER and provider endpoints/keys
├── datasets/                       # Public evaluation scenes (case_a.json, case_b.json, case_c.json)
├── schema/
│   └── result.schema.json          # JSON Schema Draft 2020-12 output contract
├── scripts/
│   └── make_results.py             # Regenerates all 4 results/*.json and logs/sample_run_case_b.jsonl
├── results/                        # Generated public-case JSON outputs (A, B, B_clearance, C)
├── logs/
│   └── sample_run_case_b.jsonl     # Sample JSONL execution trace for Case B
├── examples/
│   └── sample_result_case_a.json   # Reference sample output format
├── docs/                           # Assignment specification documents
├── nav_agent/
│   ├── __init__.py
│   ├── cli.py                      # Argument parsing, session/log wiring, top-level error handling
│   ├── config.py                   # Loads .env and environment variables into LLMConfig
│   ├── session.py                  # Loads/saves session.json and resolves case refs (e.g. 'B' -> case_b.json)
│   ├── agent.py                    # Tool-calling loop, retries, nudges, and budget guardrails
│   ├── tools.py                    # OpenAI tool schemas, argument validation, and deterministic tool execution
│   ├── models.py                   # Dataclasses (AABB, Bounds, Constraints, Route, Proof, TaskState) & scene parser
│   ├── geometry.py                 # Exact segment-to-AABB distance, route validation, sampling, Hausdorff distinctness
│   ├── planner.py                  # Adaptive lattice, A*, max-clearance Dijkstra, lanes, random_via, shortcutting
│   ├── prover.py                   # Sound mathematical infeasibility prover
│   ├── ranking.py                  # Preference sorting, 0.001 m tie-breaking, and greedy distinct selection
│   ├── result_builder.py           # Result serializer and Draft 2020-12 schema validator
│   ├── logging_utils.py            # Structured JSONL event logger
│   └── llm/
│       ├── __init__.py             # Provider factory (openai_compat | ollama | mock)
│       ├── base.py                 # LLMClient protocol, AssistantMessage, ToolCall, LLMError
│       ├── openai_compat.py        # OpenAI-compatible chat completions client with retry/backoff
│       ├── ollama.py               # Local Ollama client via /v1 OpenAI-compatible API
│       └── mock.py                 # Deterministic offline mock LLM for testing and baseline runs
└── tests/
    ├── test_geometry.py            # Analytical vs 500-case dense oracle, Case B corner trap & 1e-6 m tolerance
    ├── test_planner_prover.py      # Anchor tests for Cases A/B/C and all 3 prover conditions
    ├── test_ranking.py             # Tie-break hierarchy and distinctness wiggle rejection
    ├── test_result_builder.py      # Schema validation across ok, partial, infeasible, not_found, error
    ├── test_agent_e2e.py           # E2E Cases A/B/C, session persistence, malformed inputs, failures, guardrails
    ├── test_generality.py          # Transformed scenes + 100 random scenes verified by independent 0.01 m oracle
    └── test_providers_and_hygiene.py # Provider switching, anti-hardcoding grep, no-secrets & results schema checks
```

---

## Setup & LLM Configuration

### Prerequisites & Installation
- **Python 3.10+**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

### Environment Setup (`.env`)
Copy `.env.example` to `.env` and set `LLM_PROVIDER` (defaults to `mock` if unset):

```powershell
Copy-Item .env.example .env
```

### Switching `LLM_PROVIDER` (Zero Code Changes)

| `LLM_PROVIDER` | Purpose | Required Env Vars | Ready-to-Use Base URLs / Models (from `.env.example`) |
| :--- | :--- | :--- | :--- |
| `mock` | Deterministic offline tool-calling client | `LLM_PROVIDER=mock` | *(No network or API key required)* |
| `ollama` | Local open-weights models via Ollama `/v1` | `LLM_PROVIDER=ollama`<br>`OLLAMA_BASE_URL`<br>`OLLAMA_MODEL` | Base URL: `http://localhost:11434/v1`<br>Model: `qwen2.5:7b` |
| `openai_compat` | Any OpenAI-compatible cloud endpoint | `LLM_PROVIDER=openai_compat`<br>`LLM_BASE_URL`<br>`LLM_MODEL`<br>`LLM_API_KEY` | **OpenAI:** `https://api.openai.com/v1` (`gpt-4o-mini`)<br>**Google AI Studio:** `https://generativelanguage.googleapis.com/v1beta/openai/` (`gemini-2.5-flash`)<br>**Groq:** `https://api.groq.com/openai/v1` (`llama-3.3-70b-versatile`)<br>**Cerebras:** `https://api.cerebras.ai/v1` (`llama-3.3-70b`)<br>**Mistral:** `https://api.mistral.ai/v1` (`mistral-small-latest`)<br>**OpenRouter:** `https://openrouter.ai/api/v1` (`meta-llama/llama-3.3-70b-instruct`)<br>**GitHub Models:** `https://models.inference.ai.azure.com` (`gpt-4o-mini`) |

Common optional parameters in `.env`: `LLM_TIMEOUT=60`, `LLM_MAX_RETRIES=3`, `LLM_TEMPERATURE=0.0`.

---

## Running the Agent (Single-Command Interface)

### General CLI Syntax

```powershell
python run.py --scene <path_to_scene.json> --request "<natural_language_request>" --out <path_to_result.json> [--session <path_to_session.json>] [--log <path_to_log.jsonl>]
```

- **Session Persistence (`--session`):** Loads prior `constraints`, `scene_id`, and `history` from `session.json` (if it exists) and persists updated state after the run. Any constraint not modified by the new request is preserved.
- **Relative Case Resolution:** When a request references another case (e.g., `"Use case B obstacles..."`), `update_constraints(obstacles_from_case="B")` calls `resolve_case_file`, which resolves `"B"` or `"case B"` to `case_b.json` in the `--scene` directory (`datasets/`) and replaces only `obstacles` (updating `scene_id` to `"B"` while keeping `start`, `goal`, `max_distance`, `clearance`, etc. intact).

### Exact Commands for the 4 Public Cases

```powershell
# 1. Case A (shortest)
python run.py --scene datasets/case_a.json --request "Find three routes and recommend the shortest." --out results/result_A.json --session session.json

# 2. Case B via session (replaces obstacles with case_b.json, caps altitude at 4 m, preserves start/goal/distance/clearance)
python run.py --scene datasets/case_a.json --request "Use case B obstacles and limit altitude to 4 m." --out results/result_B.json --session session.json

# 3. Case B clearance preference via session (preserves B obstacles & 4 m altitude cap)
python run.py --scene datasets/case_a.json --request "Now find the route with the greatest clearance among the feasible routes." --out results/result_B_clearance.json --session session.json

# 4. Case C (infeasible wall)
python run.py --scene datasets/case_c.json --request "Find three routes and recommend the shortest." --out results/result_C.json
```

### Regenerating All Public Results

To regenerate `results/result_A.json`, `results/result_B.json`, `results/result_B_clearance.json`, `results/result_C.json`, and `logs/sample_run_case_b.jsonl` in one command (using a temporary `session.json` so your working tree stays clean):

```powershell
python scripts/make_results.py
```

---

## Public Cases Results Summary

> **Note:** The committed artifacts in [`results/`](results) and [`logs/sample_run_case_b.jsonl`](logs/sample_run_case_b.jsonl) were generated using `LLM_PROVIDER=mock` (as recorded in line 1 of `logs/sample_run_case_b.jsonl`: `"provider": "mock"`).

| Output File | `scene_id` | `status` | `routes` | `recommended_route_id` | Best `length_m` | Best `min_clearance_m` | `attempts` | `shortfall` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| [`results/result_A.json`](results/result_A.json) | `A` | `ok` | 3 | `R1` | `10.071` | `0.5` | `2` | — |
| [`results/result_B.json`](results/result_B.json) | `B` | `ok` | 3 | `R1` | `10.071` | `0.5` | `2` | — |
| [`results/result_B_clearance.json`](results/result_B_clearance.json) | `B` | `ok` | 3 | `R1` | `16.424` | `3.0` | `2` | — |
| [`results/result_C.json`](results/result_C.json) | `C` | `infeasible` | 0 | `null` | — | — | `1` | `proven` (`WALL_SEPARATES_START_GOAL`) |

---

## Testing & Verification

Run the entire offline test suite with:

```powershell
python -m pytest -q
```

### Test Coverage Summary
- **Geometry Oracle (`tests/test_geometry.py`):** Compares `segment_box_min_distance` against a `0.001 m` dense-sampling oracle across 500 random 3D boxes/segments, verifies Case B's `y = 2.5` exact-touch corridor (`0.500 m` clearance), rejects the Case B corner-cut trap (`~0.384 m`), and checks `1e-6 m` boundary tolerance.
- **Planner & Prover Anchors (`tests/test_planner_prover.py`):** Verifies `shortest_paths`, `lanes`, and `max_clearance` on Cases A & B, plus all 3 prover codes (`START_OR_GOAL_INVALID`, `DISTANCE_LIMIT`, `WALL_SEPARATES_START_GOAL`).
- **Ranking & Distinctness (`tests/test_ranking.py`):** Verifies `0.001 m` tie-break hierarchy and rejection of near-duplicate "wiggle" routes.
- **Result Builder & Schema (`tests/test_result_builder.py`):** Validates Draft 2020-12 schema compliance across `ok`, `partial`, `infeasible`, `not_found`, and `error` states, plus omission of structural-only failures from `rejected_routes`.
- **End-to-End, Session & Guardrails (`tests/test_agent_e2e.py`):** Tests Cases A/B/C end-to-end, session persistence, `not_found`/`partial` fallbacks, malformed JSON/missing-file inputs returning exit code `0`, simulated transient/permanent tool failures, malformed LLM argument recovery, `LLM_FAILURE`, the 12-attempt cap, premature-finish blocking, and unvalidated-route rejection.
- **Generality & Independent Oracle (`tests/test_generality.py`):** Tests translated/axis-swapped Case A & B scenes plus 100 randomized 3D scenes verified by an independent `0.01 m` dense-sampling validator.
- **Provider Switching & Hygiene (`tests/test_providers_and_hygiene.py`):** Tests `mock`, `ollama`, and `openai_compat` (mocked SDK) switching, greps `nav_agent/` for hardcoded `case_a`/`case_b`/`case_c` tokens, scans the repo for leaked API key patterns, and validates all `results/*.json`.

### Inspecting Execution Logs (`logs/sample_run_case_b.jsonl`)
Each line in a `.jsonl` log is a structured JSON event (`run_start`, `llm_call`, `llm_message`, `tool_call`, `validation`, `retry`, `proof`, `guardrail`, `tool_result`, `decision_summary`, `final`). In [`logs/sample_run_case_b.jsonl`](logs/sample_run_case_b.jsonl), you can trace:
- **Line 1:** `run_start` showing `"provider": "mock"` and initial `scene_id: "A"`.
- **Lines 4–5:** `update_constraints` switching obstacles to Case B (`"scene_id": "B"`) and setting `max_altitude: 4.0`.
- **Lines 8–10:** Attempt 1 (`strategy: "direct"`) failing validation with `"failed_checks": ["obstacle_clearance"]` and `"blocking_obstacles": ["O1"]`.
- **Lines 13–14:** `prove_infeasible` returning `"infeasible": false`.
- **Lines 17–21:** Attempt 2 (`strategy: "shortest_paths"`) generating 3 valid routes (`10.071 m`, `10.071 m`, `11.124 m`, all `0.5 m` clearance).
- **Lines 24–31:** `select_and_rank`, `finish`, `decision_summary`, and `final`.

---

## Assumptions & Known Limitations

- **Conservative Bidirectional Distinctness:** Two routes are considered distinct (`routes_distinct`) only if **both** directed Hausdorff distances $h(P, Q)$ and $h(Q, P)$ are $\ge 1.5\text{ m}$ (`MIN_DISTINCT_SEP`, sampled at `0.02 m` steps). Internally, `select_distinct_routes` uses a slightly stricter `SELECTION_MIN_SEP_M = 1.6\text{ m}` margin to ensure selected routes comfortably satisfy the `1.5 m` requirement.
- **`min_clearance_m` When Zero Obstacles Exist:** If `constraints.obstacles` is empty, `route_min_clearance` and `validate_route` return `bounds.diagonal` (the Euclidean diagonal length of the bounding box) as `min_clearance_m`.
- **`scene_id` Behavior on `obstacles_from_case`:** Calling `update_constraints(obstacles_from_case="B")` updates `state.scene_id` to the referenced scene's `id` (`"B"`) and persists that `scene_id` into `session.json`.
- **Attempt-Counting Rule:** 1 planning attempt equals 1 `generate_routes` call (plus deterministic validation of all candidates it returns). Up to `3` consecutive tool execution exceptions are retried without consuming a planning attempt; `update_constraints`, `prove_infeasible`, `select_and_rank`, `get_state`, and `finish` do not consume planning attempts.
- **Prover Completeness Trade-Off:** `prove_infeasible` is **sound** (never produces a false `infeasible` verdict) but intentionally incomplete for arbitrary non-planar multi-obstacle labyrinth blockages. When no proof is found and no valid route is discovered within 12 attempts, the agent honestly reports `status: "not_found"` (`SEARCH_BUDGET_EXHAUSTED`).
- **Lattice Resolution Trade-Offs:** `_build_adaptive_lattice` caps non-anchor coordinates at `13` per axis (with `0.45 m` minimum spacing for extras). On scenes with extreme obstacle counts, narrow non-axis-aligned corridors may require `random_via` retries rather than the initial adaptive grid.
