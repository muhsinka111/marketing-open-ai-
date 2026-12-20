# Product investigation and build plan

Evidence comes from public HTML at https://okara.ai, /login, /pricing, /mcp and the 42 documentation routes below. Chrome could not establish a session. No private UI screens, screenshots, timings, notifications, account settings or customer data were available. Documentation describes intended behavior and doesn't prove live availability. No trial was started.

1. Establish isolated account sessions, brand switching and editable website, audience, voice, competitors and durable instructions.
2. Connect the overview, chronological activity, chat, agent feed and calendar to one queue. Start with truthful empty states, show pending work, errors and review decisions. Build campaign briefs and manual drafts before adding model generation.
3. Execute specialty prompts with brand context, optional peer review and scheduled repeats. Separate draft review from outbound actions. Implement one OAuth publishing channel, optional media and MCP tools, site extraction and billing.
4. Verify isolation, workflows, worker and layouts on local PostgreSQL, then provision separate services when authorized. Track remaining feature gaps in README.

## Public documentation inventory

Each line identifies the route and documented sections. The public login offers Google, email continuation, loading and cookie preferences. Pricing advertises trial, monthly and annual billing. Public MCP instructions describe an inbound connector for external assistants.
- /docs/channels/articles Writer Agent • Writer Agent • What you get • Article types • Quality • Publishing • WordPress • Webflow • Framer • How often articles are added
- /docs/channels/facebook Facebook Agent • Facebook Agent • What you get • Voice and style • Publishing • Connect Facebook • Social analytics
- /docs/channels/hacker-news Hacker News Agent • Hacker News Agent • What you get • The HN standard • Choosing which version to post • Posting
- /docs/channels/influencer Influencer Agent • Influencer Agent • How to start a campaign • Creator matching • Funding • Outreach • Tracking submissions • Cancelling a campaign • Supported platforms • Payouts • Pricing • For creators
- /docs/channels/linkedin LinkedIn Agent • LinkedIn Agent • What you get • Voice and style • Content categories • Posting • Connect LinkedIn
- /docs/channels/overview Channels Overview • Active agents • SEO Agent • GEO Agent • Reddit Agent • X Agent • LinkedIn Agent • Articles Writer Agent • Hacker News Agent • UGC Agent • Coding Agent • Influencer Agent • Facebook Agent • Lite vs Pro vs Enterprise • Publishing
- /docs/channels/reddit Reddit Agent • Reddit Agent • What you get • The quality bar • Subreddits • Taking action • How often it updates
- /docs/channels/seo SEO Agent • SEO Agent • What you get • Sub-page audits • Applying fixes • How often it updates
- /docs/channels/twitter-x Twitter / X Agent • Twitter / X Agent • What you get • Posting • Connect Twitter / X • Editing drafts • What the tweets cover • Plan availability
- /docs/channels/ugc UGC Agent • UGC Agent • How to make a clip • Formats • Publishing • TikTok • Instagram • Facebook • Credits
- /docs/credits Credits • How many credits you get • What uses credits • Talk to AI CMO • When credits run low • Top-up packs • Starter • Growth • Scale • Checking your balance • Okara wallet
- /docs/dashboard/agents-feed Agents Feed • How it works • Card types • Tabs • Taking action • Writing instructions
- /docs/dashboard/company Company • Your profile • Strategy documents • Competitors • Editing documents
- /docs/dashboard/overview Dashboard Overview • Panels • AI CMO Terminal • Company • Analytics • Agents Feed • Talk to AI CMO
- /docs/dashboard/talk-to-ai-cmo Talk to AI CMO • Daily rundown • Context pills • What to ask • Reading social accounts • Images • Plan access
- /docs/dashboard/terminal AI CMO Terminal • What you will see • Project switcher • During initial setup
- /docs/faq FAQ • Getting started • Dashboard and data • Credits • Features and agents • Privacy and data • Support
- /docs/features/localization Localization • Supported languages • Setting your language • What gets translated • Translating previously generated documents • RTL support • Per-account, not per-project
- /docs/features/multi-project Multiple Projects • What each project gets • Switching between projects • Adding a new project • Use cases
- /docs/features/seo-fixes SEO Fixes • What can be fixed automatically • Applying a fix • Static Webflow pages • Reviewing before applying • Fix history
- /docs/features/team-sharing Team Sharing • What teammates can do • Inviting a teammate • Sharing via link • Revoking access
- /docs/features/website-refresh Website Refresh • What it does • When to use it • How to trigger it • Automatic refreshes
- /docs/guides/cmo-setup-guide Troubleshooting • Common reasons for failure • Whitelisting OkaraBot • Onboarding failed after the website was accepted • Learn more about OkaraBot
- /docs/guides/google-analytics Setting up Google Analytics 4 • Step 1: Create a Google Analytics account • Step 2: Create a property • Step 3: Set up a data stream • Step 4: Add the tracking code to your site • Step 5: Verify it’s working • Connect to Okara • Connect Google Analytics
- /docs/guides/google-search-console Setting up Google Search Console • Step 1: Add your property • Step 2: Verify ownership • Step 3: Submit your sitemap • Connect to Okara • Connect Google Search Console
- /docs/integrations/facebook Facebook • What it unlocks • Setup • Permissions • Reconnecting
- /docs/integrations/framer Framer • What gets published • Setup • Publish settings • After connecting
- /docs/integrations/github GitHub • What it unlocks • How to connect • How it works • Disconnecting
- /docs/integrations/google-analytics Google Analytics • What you see after connecting • Setup • Data sync • Permissions
- /docs/integrations/google-search-console Google Search Console • What you see after connecting • Setup • Data sync • Using it with your SEO Agent • Permissions
- /docs/integrations/instagram Instagram • What it unlocks • Setup • Permissions • Reconnecting
- /docs/integrations/linkedin-oauth LinkedIn • What it unlocks • Setup • Personal profile vs company page • Permissions
- /docs/integrations/overview Integrations Overview • Article publishing • WordPress • Webflow • Framer • Socials • X (Twitter) • LinkedIn • Instagram • TikTok • Facebook • Code repository • GitHub • Analytics • Google Analytics • Google Search Console • Messaging • WhatsApp • Telegram • Managing integrations
- /docs/integrations/telegram Telegram • What it unlocks • Setup • How it works • Disconnecting • Credits
- /docs/integrations/tiktok TikTok • What it unlocks • Setup • Permissions • Reconnecting
- /docs/integrations/twitter-oauth Twitter / X • What it unlocks • Setup • Permissions • Reconnecting
- /docs/integrations/webflow Webflow • What gets published • Setup • Publish settings • SEO fixes
- /docs/integrations/whatsapp WhatsApp • What it unlocks • Setup • How it works • Disconnecting • Credits
- /docs/integrations/wordpress WordPress • What gets published • Setup: WordPress.com • Setup: Self-hosted WordPress • Publish settings • SEO fixes
- /docs/introduction Introduction • Okara AI CMO • What you get • Strategy Documents • Analytics • Daily Content • The agents • Reddit Agent • SEO Agent • GEO Agent • X Agent • Articles Writer Agent • LinkedIn Agent • Hacker News Agent • UGC Agent • Coding Agent • Influencer Agent • Who it’s for • Ready to start? • Quickstart
- /docs/plans Plans • AI CMO Lite • AI CMO Pro • Enterprise • Free trial • What’s included • Upgrading
- /docs/quickstart Quickstart • Step 1: Enter your URL • Step 2: Watch the terminal • Company • Analytics • Agents Feed • Talk to AI CMO • Step 3: Take your first action • What happens next • Explore your dashboard • Connect your channels
