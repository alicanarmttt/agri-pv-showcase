# Code samples

A small, hand-picked set of excerpts from the (private) Agri-PV Optimizer codebase. They show how I write and test code.
They are **not** the decision engine: the smart control logic, the digital-twin coupling and the tuned parameters stay private.

| Folder | What it shows | Runnable |
|---|---|---|
| [`safety-interlock/`](safety-interlock/) | A fail-safe tracker interlock (hail, wind, data loss) with hold times and priorities, a strictly validated Pydantic spec, and 9 behaviour tests | Yes |
| [`golden-test/`](golden-test/) | The characterization ("golden") test that proves refactors do not change the engine's output | Excerpt (needs the full project) |
| [`ui-components/`](ui-components/) | Two React components from the design system: a KPI tile with sparkline and a status badge that marks unverified values | Excerpt (needs the project's design tokens) |

## Run the safety interlock tests

```bash
cd safety-interlock
pip install -r requirements.txt
python -m pytest -q
```

## What to look for

- **Safety before strategy.** The interlock runs in front of the controller and overrides it. With no data it parks the
  panel; it never falls back to demo values. See `safety.py` and the "data loss keeps hail stow" test.
- **A schema as the single source of truth.** `extra="forbid"` plus physical bounds on every field (`spec.py`); the control
  code contains no hard-coded physics numbers.
- **Tests as specification.** Each test is one short scenario with a plain-language name.
- **Honesty about values.** `verified` / `source` fields and the `ASSUMPTION` badge keep unsourced numbers visible as such.

The excerpts are adapted for reading (comments translated to English, the schema trimmed to the tracker). Behaviour matches the
original code.
