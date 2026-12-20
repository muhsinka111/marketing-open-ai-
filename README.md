# Maketor — Your AI Marketing Team

A working early release built with Next.js, React, TypeScript, Tailwind CSS, PostgreSQL and a Node worker. The [public reference inventory](PLAN.md) distinguishes documentation coverage from verified behavior. [Railway project](https://railway.com/project/4180b5ca-8273-4dbd-a60a-69d3b2c5c7e4) · [Web app](https://web-production-afc5ced3.up.railway.app)

## Getting started

1. Use Node 24 and an empty PostgreSQL database. Copy .env.example to .env and set DATABASE_URL and APP_URL. Use an exact origin without a trailing slash. Use HTTPS outside localhost.
2. Run `npm ci`, then `npm run migrate`. The schema is idempotent for this release. Back up the database before upgrades.
3. Run `npm run dev` and `npm run worker` in separate terminals. For a production build run `npm run build` followed by `npm start`.
4. Create an account, add a brand with its HTTPS website and fill in Brand memory. Use Campaigns to add a brief, then Add task → Manual draft. Edit and save before approving. Use Reminder to test the worker without external providers. The feed refreshes every six seconds.
5. Run `npm test` with a running web app, worker and Chromium. Set CHROME_PATH for a browser outside /usr/bin/chromium and TEST_URL for another origin. This creates random example.com test accounts, brands and campaigns and leaves those records in the target database. Use a disposable database for routine tests. Screenshots stay in test-output, outside Git.

## Railway

The separate web and worker services follow main in muhsinka111/marketing-open-ai-. Both build the Dockerfile. Set ROLE to web or worker, PORT to 3000, APP_URL to the public web origin and DATABASE_URL to Railway's private `${{Postgres.DATABASE_URL}}` reference on both services. Only web requires a domain. Web runs migrations on startup. The worker retries if PostgreSQL is unavailable at startup. Check /api/health and confirm a reminder reaches Complete. This health endpoint probes the accounts table only. Configure backups, spending alerts and uptime monitoring in Railway before accepting real customers.

## Integration setup

No credentials are bundled. Set variables in Railway and redeploy affected services. Configured means environment settings are present. Verify each provider in an isolated test account before enabling it for customers. External operations may incur charges.

- AI, media and MCP require a comma-separated PROVIDER_ACCOUNT_IDS allowlist on both services. Copy the exact account UUID from Connections. Keep the list empty until usage is authorized. Repeating tasks continue to incur costs until their queued occurrence is cancelled. AI receives brand details, campaign context, six recent outputs and up to thirty performance rows. A second reviewer uses an additional model request.
- For OpenAI set AI_MODEL and OPENAI_API_KEY. For a compatible endpoint set AI_BASE_URL including its version path and use a key issued only for that endpoint. For Claude set AI_PROVIDER=anthropic, AI_MODEL and ANTHROPIC_API_KEY. Set these on web and worker. Model selection is deployment-wide.
- For image and video set FAL_KEY on both services. Optional FAL_IMAGE_MODEL and FAL_VIDEO_MODEL must accept a prompt through fal.run and return images[0].url or video.url. The synchronous adapter times out after three minutes. URLs may expire.
- For Playwright, install Chromium via `npx playwright install chromium` locally or set CHROME_PATH. The Docker build includes headless Chromium. Use AUDIT_HOSTS on both services for exact, comma-separated, administrator-approved public hostnames. Only add hosts you have permission to audit. Use direct HTTPS URLs without redirects. The worker reads the brand page plus at most three competitor URLs without scripts. Isolate browser egress from internal infrastructure before expanding this allowlist.
- For LinkedIn, enable OpenID Connect and Share on LinkedIn in a developer app. Set the authorized redirect URL to APP_URL/api/callback. Set LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET on web and the same TOKEN_KEY on web and worker using 32 random bytes encoded as 64 hex characters. Back up this key privately. Connect from each brand. Grants use openid, profile and w_member_social. Reconnect expired tokens. Scheduled posts use the connected personal account at execution time. Cancel queued posts before switching accounts. Review mode requires approval before posting. Approval of a draft alone never posts it.
- For MCP set MCP_URL, MCP_TOOL and optionally MCP_TOKEN on both services. Use a trusted Streamable HTTP server and a least-privilege tool. Input is JSON arguments. The tool identity is shared by authorized accounts. Avoid granting multi-customer access to a shared private resource.
- For subscriptions configure a recurring Stripe Price and Customer Portal in a sandbox. Set STRIPE_PRICE_ID, STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET on web. Subscribe APP_URL/api/stripe to customer.subscription.created, updated and deleted. Verify Checkout, signed events and cancellation in the sandbox. Subscription status is recorded. Entitlements, usage metering and credit enforcement are unfinished.

## Coverage compared with public Okara documentation

| Area | Maketor release | Remaining work |
| --- | --- | --- |
| Projects and onboarding | Email and password login, separate brands, website, editable memory and competitors | No automated discovery at signup, strategy document library, team invites, localization or account recovery |
| Dashboard and terminal | Task feed, errors, filters, approvals, activity, calendar and reminders | No full event timeline, daily digests or push notifications |
| Marketing team | Thirteen specialist prompt profiles including the ten requested roles, shared recent context and optional peer revision | No independent long-running research agents, community monitoring, ad buying, creator sourcing or email delivery |
| SEO and competitors | Allowlisted single-page browser audit plus optional model analysis using recent audit context | No deep crawl, keyword or backlink data, automated GitHub fixes or AI citation tracking |
| Social, articles and media | Text drafting, LinkedIn personal post scheduling, fal image and video adapters | X, Instagram, TikTok, Facebook, CMS publishing, WhatsApp and Telegram are absent |
| Campaigns and reporting | Campaign briefs, archiving, UTM builder, daily performance entry, CTR, conversion rate and return on ad spend | No automatic GA4, Search Console or ad imports |
| Automation | PostgreSQL queue, one-off and daily or weekly runs, autonomous or review mode, outbound MCP tool call | No inbound MCP server or general natural-language tool orchestration |
| Commercial | Stripe Checkout, portal and webhook implementation | No verified payments, plan limits, wallet or credits |

## Operations and limits

One account owns its brands. API queries scope data to that account. Passwords use scrypt. Random session cookies are HTTP-only, expire after 14 days and are stored as digests. The worker uses row locking with SKIP LOCKED. Stale runs fail after ten minutes. Inspect remote state before retrying failures. The calendar and task counts use the last 300 created jobs per brand. Archive changes campaign status only. Cancel queued tasks separately. Repeats use fixed intervals and create the next instance after a successful run.

Before commercial launch, add verified email, recovery, account deletion, per-tenant quotas, edge abuse protection, robust provider idempotency and token renewal, queue observability, pagination, data retention controls and operational security review. Validate external adapters with owner-authorized test credentials. Never store access keys in brand memory.

## Test coverage

The Chromium suite in tests/e2e.mjs runs at 1440×900 and 390×900. It covers password registration, HTTPS brand setup, campaign creation, manual drafting and revision, approval, reminder execution, reload persistence, all navigation views, viewport overflow, recording results, calculated click-through rate, editing brand memory, brand switching, logout and sign-in, unavailable AI rejection and a cross-account write rejection. It checks uncaught page errors. It does not exercise paid APIs, production billing, real social publishing or OAuth consent.
