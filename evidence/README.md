# Evidence index

All linked run records below are genuine GitHub Actions runs from this repository.

- Latest green main workflow, including API, UI, k6, ZAP, quality gate and Pages job: [run #7](https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/actions/runs/46670812409).
- ZAP workspace permission fix through a reviewed PR: [PR #1](https://github.com/EngAhmedMohamedA/food-dash-shopgate-pipeline/pull/1).
- Branch protection is enabled on `main`: PR required, `quality-gate` required, branch must be current, and bypass list empty. Capture a real screenshot in this folder when convenient.
- Pages deployment job succeeded in run #7, but direct URL verification returned 404; a follow-up workflow change fixes the nested report path and still needs a green deployment plus URL check.

The assignment's three seeded-fault PR cycles (UI/API failure, impossible k6 threshold, and ZAP `FAIL` alert), each showing a blocked merge and then a fixed green result, are not complete. No screenshots for these events are included or implied.

Screenshots must be captured from the real browser or GitHub interface. Crop the browser toolbar and Windows taskbar as requested, but do not alter the page content or manufacture an event.
