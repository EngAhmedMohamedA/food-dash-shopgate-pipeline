# Assistant-supported decisions

This log records only assistance used to understand the assignment and implement its checks. Each suggestion below was checked against the project files or actual run output; it does not replace the student's review.

| Interaction | Suggestion | Verification | Decision |
|---|---|---|---|
| Source selection | Use the supplied ZIP's app as the test target. | The archive README and `app/server.js` identify it as a booking app, while the assignment requires an e-shop. | Rejected; using an unrelated booking app would not meet the project scope. |
| Project scope | Build on the user's FoodDash Mini Checkout and keep the target local with synthetic data. | The existing HTML is a food-store checkout page. All 12 Playwright API/UI tests passed locally; the 50-case UI repeat passed; the 2-VU/30-second k6 smoke passed; and the ZAP passive baseline returned 0 FAIL and 0 WARN after the header fixes. | Accepted for this practice pipeline; the small in-memory app and its limits are disclosed in the plan. These are local results, not Actions evidence. |
| Gate design | Keep API, UI, performance and passive security checks as separate jobs, then combine their results in one required gate. | The workflow declares four independent result jobs and a `quality-gate` that fails unless each result is `success`. A real Actions run is still needed to validate the hosted workflow. | Accepted for local implementation; hosted verification pending. |
