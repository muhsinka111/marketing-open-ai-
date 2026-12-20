# Verification record

| Check | Result |
| --- | --- |
| Next production build, strict TypeScript, migration against PostgreSQL | Passed |
| Chromium at 1440×900 and 390×900, local and deployed, revision 194c771 | Passed all checks in tests/e2e.mjs |
| Railway web and worker deployments, GET /api/health | Successful |
| Account isolation | A second signed-in account received HTTP 403 when creating a campaign under the first account's brand |
| Metrics | Saved 15 clicks and 100 impressions and verified 15.00% CTR |
| Local worker, isolated PostgreSQL schema | Completed a weekly reminder and queued the next occurrence seven days later. Rejected an AI job without provider authorization |
| Local worker auditing live Maketor | Passed after configuring Chromium to respect HTTPS_PROXY. Read title and description and produced a review item. This is a static-document audit. JavaScript-rendered content is excluded |
| External vendors | No paid inference, media generation, live publication, OAuth grant, MCP server call, ad delivery or payment tested |

The browser suite creates isolated records with randomized example.com addresses and random passwords. Screenshots are excluded from the public repository. Tested Chromium viewport sizes do not establish coverage for Safari, Firefox, physical phones, assistive technologies or all screen sizes. The reference product's private workflows remain unverified.
