# Evidence to collect from the real repository

Save genuine screenshots and links here after the following events occur:

- Green `main` workflow, including all four jobs and the quality gate.
- Published Pages report.
- `main` branch protection with required `quality-gate`, up-to-date branch and bypass disabled.
- Three seeded-fault pull requests: failing UI/API test, impossible k6 threshold (exit 99), and ZAP rule configured to FAIL; each must show the red quality gate and blocked merge.
- Fixed green result for each seeded-fault pull request.

Screenshots should be captured from the actual GitHub or local test page. Do not add mockups, altered run states, or screenshots that imply an event happened when it did not.
