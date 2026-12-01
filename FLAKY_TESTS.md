# Flaky-test policy

## Policy

- Keep tests deterministic and use synthetic data.
- Do not increase retries to hide a failure. CI retries once only to preserve a trace from the first retry; a failed retry still fails its job and the quality gate.
- A test is quarantined only after a reproduced intermittent failure is recorded with a tracking issue, owner, reason and removal date. Quarantined tests do not silently disappear from the evidence.
- Rerun an unchanged pull request three times and run the smoke set with `--repeat-each=10`; record the actual URLs, counts and failure rate below.

## Repeat-each evidence

- Command: `npx playwright test --project=ui --repeat-each=10`
- Run URL / local date: Local Windows run, 2026-12-01 (not a GitHub Actions run)
- Cases executed: 5 UI tests × 10 repeats = 50
- Failures: 0
- Failure rate: 0%
- Result and follow-up: All 50 passed. Three unchanged pull-request reruns remain to be recorded after GitHub setup.

No repeat-each result has been recorded yet.
