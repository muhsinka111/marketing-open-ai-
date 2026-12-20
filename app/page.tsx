"use client";
import { useEffect, useState, useRef, FormEvent } from "react";
import {
  PanelsTopLeft,
  MessagesSquare,
  UsersRound,
  CalendarDays,
  ChartNoAxesCombined,
  Plug,
  Building2,
  FolderKanban,
  LogOut,
  Plus,
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  ChevronRight,
  ChevronsUpDown,
  Inbox,
  Sparkles,
  Check,
  Feather,
  Send,
  ClipboardList,
  Palette,
  Search,
  ScanEye,
  Megaphone,
  Mail,
  TrendingUp,
  Globe,
  MessageSquare,
  Video,
  Layers,
  ChevronLeft,
} from "lucide-react";
import { Reports, Tracking } from "./reports";
import { team } from "../lib/team";
const icons = [
  Sparkles,
  ClipboardList,
  Send,
  Feather,
  Palette,
  Search,
  ScanEye,
  Megaphone,
  Mail,
  TrendingUp,
  Globe,
  MessageSquare,
  Video,
];
const nav = [
  "Overview",
  "Team chat",
  "AI team",
  "Agent feed",
  "Campaigns",
  "Calendar",
  "Analytics",
  "Brand memory",
  "Connections",
];
const navIcons = [
  PanelsTopLeft,
  MessagesSquare,
  UsersRound,
  Inbox,
  FolderKanban,
  CalendarDays,
  ChartNoAxesCombined,
  Building2,
  Plug,
];
const kinds = {
  ai: "AI assignment",
  manual: "Manual draft",
  reminder: "Reminder",
  audit: "Website audit",
  linkedin: "LinkedIn post",
  image: "Generate image",
  video: "Generate video",
  mcp: "MCP tool",
};
type Kind = keyof typeof kinds;
type Row = Record<string, any>;
const format = (v: string) =>
  new Date(v).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const dayKey = (d: Date) =>
  [d.getFullYear(), d.getMonth(), d.getDate()].join("-");
function Logo() {
  return (
    <div className="logo">
      <svg width="34" height="34" viewBox="0 0 40 40" fill="currentColor">
        <path d="M3 32V19Q3 8 13 8V32ZM15 32V19Q15 8 25 8V32ZM27 32V19Q27 8 37 8V32Z" />
      </svg>
      Maketor
    </div>
  );
}
function Avatar({ i }: { i: number }) {
  const Icon = icons[i] || Sparkles;
  return (
    <span className={"avatar c" + (i % 5)}>
      <Icon size={20} />
    </span>
  );
}
export default function Page() {
  const [data, set] = useState<Row>(),
    [page, P] = useState(0),
    [login, L] = useState(false),
    [modal, M] = useState(""),
    [error, E] = useState(""),
    [busy, B] = useState(false),
    [menu, U] = useState(false),
    [filter, F] = useState("All"),
    [kind, K] = useState<Kind>("ai"),
    [seed, S] = useState<Row>({}),
    [month, D] = useState(new Date()),
    [notice, N] = useState("");
  const seq = useRef(0);
  const brand = data?.brand,
    flags = data?.flags || {},
    jobs: Row[] = data?.jobs || [],
    campaigns: Row[] = data?.campaigns || [];
  const pending = jobs.filter((j) => ["Pending", "Review"].includes(j.state));
  const queued = jobs.filter((j) => j.state === "Queued");
  const current = jobs.find((j) => j.id === seed.id);
  const active = campaigns.filter((c) => c.status === "Active");
  async function refresh(id = localStorage.mkBrand || "") {
    const n = ++seq.current;
    try {
      const r = await fetch("/api/state?brand=" + encodeURIComponent(id), {
        cache: "no-store",
      });
      if (!r.ok) throw Error();
      const state = await r.json();
      if (n === seq.current) {
        set(state);
        localStorage.mkBrand = state.brand?.id || "";
      }
    } catch {
      E("Cannot load workspace. Check your connection.");
    }
  }
  useEffect(() => {
    refresh();
    const status = new URLSearchParams(location.search).get("linkedin");
    if (status) {
      P(8);
      N(
        status === "connected"
          ? "LinkedIn connected"
          : "LinkedIn authorization failed",
      );
      history.replaceState({}, "", "/");
    }
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 6000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        M("");
        U(false);
        E("");
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  function go(p: number) {
    P(p);
    M("");
    U(false);
    F("All");
    E("");
    N("");
    window.scrollTo(0, 0);
  }
  function show(m: string, s: Row = {}) {
    U(false);
    E("");
    S(s);
    M(m);
    K(s.kind || "ai");
  }
  async function submit(action: string, b: Row = {}, message = "") {
    if (busy) return;
    B(true);
    E("");
    try {
      const r = await fetch("/api/" + action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ brand: brand?.id, ...b }),
      });
      const result = await r.json();
      if (!r.ok) throw Error(result.error);
      if (result.url) {
        location.assign(result.url);
        return;
      }
      await refresh(action === "brand" ? result.id : undefined);
      M("");
      if (["brand", "logout", "login", "register"].includes(action)) go(0);
      if (action === "task" && (page !== 1 || modal)) go(3);
      N(message);
    } catch (e) {
      E((e as Error).message);
    } finally {
      B(false);
    }
  }
  function form(action: string, extra: Row = {}, message = "") {
    return (e: FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      submit(
        action,
        { ...Object.fromEntries(new FormData(e.currentTarget)), ...extra },
        message,
      );
    };
  }
  const alert = error && (
    <p role="alert" className="error">
      {error}
    </p>
  );
  const save = (label: string) => (
    <button className="primary" disabled={busy}>
      {busy ? "Saving…" : label}
      <ArrowRight size={17} />
    </button>
  );
  const brandForm = (edit = false) => (
    <form
      key={edit ? brand.id : "new"}
      onSubmit={form(
        "brand",
        { brand: edit ? brand.id : undefined },
        "Brand saved",
      )}
    >
      <label>
        Company name
        <input
          name="name"
          defaultValue={edit ? brand.name : ""}
          required
          maxLength={120}
          placeholder="Acme Studio"
        />
      </label>
      <label>
        Company website
        <input
          type="url"
          name="site"
          required
          pattern="https://.*"
          defaultValue={edit ? brand.site : ""}
          placeholder="https://example.com"
        />
      </label>
      {edit && (
        <>
          <label>
            Brand memory
            <textarea
              name="memory"
              defaultValue={brand.memory}
              rows={7}
              placeholder="What you sell, who you serve, brand voice, goals and team instructions…"
            />
          </label>
          <label>
            Competitor websites
            <textarea
              name="rivals"
              defaultValue={brand.rivals}
              placeholder="One HTTPS address per line"
            />
          </label>
        </>
      )}
      {save(edit ? "Save changes" : "Create workspace")}
    </form>
  );
  if (!data)
    return (
      <main className="loading">
        <Logo />
        {alert || "Opening your workspace…"}
        {error && <button onClick={() => refresh()}>Retry</button>}
      </main>
    );
  if (!brand)
    return (
      <main className="auth">
        <section className="poster">
          <Logo />
          <div>
            <h1>
              Your AI
              <br />
              marketing team<span>.</span>
            </h1>
            <p>From the first brief to the next big launch.</p>
          </div>
        </section>
        <section className="access">
          <div>
            <div className="mobileLogo">
              <Logo />
            </div>
            <div className="eyebrow">
              <span />
              {data.email ? "BRAND SETUP" : "MAKETOR WORKSPACE"}
            </div>
            <h2>
              {data.email
                ? "Meet your brand"
                : login
                  ? "Welcome back"
                  : "Create your account"}
            </h2>
            <p>
              {data.email
                ? "Add your business to start planning campaigns."
                : login
                  ? "Sign in to your marketing workspace."
                  : "Bring your campaigns, content and AI team together."}
            </p>
            {data.email ? (
              brandForm()
            ) : (
              <form onSubmit={form(login ? "login" : "register")}>
                <label>
                  Work email
                  <input
                    type="email"
                    required
                    name="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                  />
                </label>
                <label>
                  Password
                  <input
                    name="password"
                    type="password"
                    autoComplete={login ? "current-password" : "new-password"}
                    minLength={10}
                    required
                    placeholder="At least 10 characters"
                  />
                </label>
                {save(login ? "Sign in" : "Create account")}
              </form>
            )}
            {alert}
            <p className="switch">
              {!data.email &&
                (login ? "New to Maketor? " : "Already have an account? ")}
              <button
                onClick={() => {
                  if (data.email) submit("logout");
                  else L(!login);
                  E("");
                }}
              >
                {data.email
                  ? "Sign out"
                  : login
                    ? "Create an account"
                    : "Sign in"}
              </button>
            </p>
          </div>
        </section>
      </main>
    );
  const empty = (title: string, desc: string) => (
    <div className="empty">
      <Layers size={23} />
      <strong>{title}</strong>
      <p>{desc}</p>
    </div>
  );
  const task = (s: Row = {}) => show("New task", s);
  const list = (items: Row[]) =>
    items.length
      ? items.map((j) => (
          <button
            className="job"
            key={j.id}
            onClick={() => show("Task details", j)}
          >
            <Avatar i={team.findIndex((t) => t[0] === j.agent)} />
            <div className="min-w-0 flex-1">
              <b className="block truncate">
                {j.kind === "manual" ? j.output : j.prompt}
              </b>
              <small>
                {kinds[j.kind as Kind]} · {format(j.due)}
              </small>
            </div>
            <span className={"pill " + j.state}>{j.state}</span>
            <ChevronRight size={16} />
          </button>
        ))
      : empty("No tasks here yet", "Create a task to start your feed.");
  const agents = (n: number) => (
    <div className="agents">
      {team.slice(0, n).map(([agent, prompt], i) => (
        <button key={agent} onClick={() => task({ agent, prompt })}>
          <div className="flex justify-between items-center">
            <Avatar i={i} />
            <ArrowUpRight size={17} />
          </div>
          <b>{agent}</b>
          <p>{prompt}</p>
        </button>
      ))}
    </div>
  );
  const total = [
    pending.length,
    queued.length,
    jobs.filter((j) => ["Complete", "Approved", "Published"].includes(j.state))
      .length,
    active.length,
  ];
  const stats = (
    <div className="stats">
      {["Needs review", "Scheduled", "Completed", "Active campaigns"].map(
        (s, i) => (
          <button
            key={s}
            onClick={() => {
              go(i === 3 ? 4 : 3);
              if (i !== 3) F(s);
            }}
          >
            <span>{s}</span>
            <strong>{total[i]}</strong>
          </button>
        ),
      )}
    </div>
  );
  const filtered =
    filter === "All"
      ? jobs
      : filter === "Needs review"
        ? pending
        : filter === "Scheduled"
          ? queued
          : filter === "Completed"
            ? jobs.filter((j) =>
                ["Complete", "Approved", "Published"].includes(j.state),
              )
            : jobs.filter((j) => j.state === filter);
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const result = (j: Row) =>
    j.output &&
    (["video", "image"].includes(j.kind) ? (
      <a href={j.output} target="_blank" rel="noreferrer">
        Open generated {j.kind} ↗
      </a>
    ) : (
      <p className="copy">{j.output}</p>
    ));
  return (
    <div className="shell">
      {menu && (
        <button
          aria-label="Close menu"
          className="shade"
          onClick={() => U(false)}
        />
      )}
      <aside className={menu ? "open" : ""}>
        <Logo />
        <button className="brand" onClick={() => show("Switch brand")}>
          <span>{brand.name[0]}</span>
          <b className="truncate flex-1">{brand.name}</b>
          <ChevronsUpDown size={16} />
        </button>
        <nav>
          {nav.map((n, i) => {
            const Icon = navIcons[i];
            return (
              <div key={n}>
                {[0, 4, 7].includes(i) && (
                  <small>
                    {i === 0 ? "WORKSPACE" : i === 4 ? "MARKETING" : "SETTINGS"}
                  </small>
                )}
                <button
                  className={page === i ? "selected" : ""}
                  onClick={() => go(i)}
                >
                  <Icon size={18} />
                  {n}
                  {i === 3 && pending.length > 0 && <em>{pending.length}</em>}
                </button>
              </div>
            );
          })}
        </nav>
        <div className="account">
          <span className="truncate">{data.email}</span>
          <button
            title="Sign out"
            aria-label="Sign out"
            onClick={() => submit("logout")}
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      <main className="workspace">
        <header>
          <button className="hamb" aria-label="Menu" onClick={() => U(true)}>
            <Menu />
          </button>
          <b>{nav[page]}</b>
          <div className="flex-1" />
          <button
            className="primary"
            onClick={() => (page === 4 ? show("New campaign") : task())}
          >
            <Plus size={17} />
            {page === 4 ? "New campaign" : "New task"}
          </button>
        </header>
        <div className="content" key={brand.id}>
          {!modal && alert}
          {notice && (
            <button className="notice" onClick={() => N("")}>
              {notice}
              <X size={16} />
            </button>
          )}
          {page === 0 ? (
            <>
              <div className="hero">
                <small>YOUR WORKSPACE</small>
                <h2>{brand.name}</h2>
                <p>
                  {pending.length
                    ? pending.length + " items awaiting your review."
                    : "What would you like to work on today?"}
                </p>
                <button className="primary" onClick={() => go(1)}>
                  <Sparkles size={17} />
                  Talk to your team
                </button>
              </div>
              {stats}
              <div className="heading">
                <h3>Your AI team</h3>
                <button onClick={() => go(2)}>
                  All agents <ArrowRight size={15} />
                </button>
              </div>
              {agents(3)}
              <div className="heading">
                <h3>Recent activity</h3>
                <button onClick={() => go(3)}>
                  View feed <ArrowRight size={15} />
                </button>
              </div>
              <section className="panel">{list(jobs.slice(0, 4))}</section>
            </>
          ) : (
            <h2>{nav[page]}</h2>
          )}
          {page === 1 && (
            <>
              <section className="panel">
                {jobs.some((j) => j.kind === "ai")
                  ? jobs
                      .filter((j) => j.kind === "ai")
                      .reverse()
                      .map((j) => (
                        <article key={j.id}>
                          <p className="bubble">{j.prompt}</p>
                          <b>
                            {j.agent} · {j.state}
                          </b>
                          {result(j)}
                          {j.error}
                        </article>
                      ))
                  : empty(
                      "Start a conversation",
                      "Your agents share brand memory and recent work.",
                    )}
              </section>
              <form
                className="panel pad"
                onSubmit={(e) => {
                  const f = e.currentTarget;
                  form("task", { kind: "ai" })(e);
                  if (flags.ai) f.reset();
                }}
              >
                <select aria-label="Agent" name="agent">
                  {team.map(([a]) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
                <textarea
                  name="prompt"
                  required
                  placeholder="Ask your marketing team…"
                />
                {flags.ai ? (
                  save("Send message")
                ) : (
                  <button
                    type="button"
                    className="primary"
                    onClick={() => go(8)}
                  >
                    View AI setup
                  </button>
                )}
              </form>
            </>
          )}
          {page === 2 && agents(team.length)}
          {page === 3 && (
            <>
              <div className="tabs">
                {[
                  "All",
                  "Needs review",
                  "Scheduled",
                  "Completed",
                  "Failed",
                  "Cancelled",
                ].map((f) => (
                  <button
                    key={f}
                    className={filter === f ? "active" : ""}
                    onClick={() => F(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <section className="panel">{list(filtered)}</section>
            </>
          )}
          {page === 4 &&
            (campaigns.length
              ? campaigns.map((c) => (
                  <section key={c.id} className="panel pad">
                    <small>{c.status}</small>
                    <h3>{c.name}</h3>
                    <p className="copy">{c.brief}</p>
                    <div className="actions">
                      {c.status === "Active" && (
                        <button onClick={() => task({ campaign: c.id })}>
                          Add task
                        </button>
                      )}
                      <button onClick={() => show("Tracking link", c)}>
                        Tracking link
                      </button>
                      <button onClick={() => submit("archive", { id: c.id })}>
                        {c.status === "Active" ? "Archive" : "Restore"}
                      </button>
                    </div>
                    {list(jobs.filter((j) => j.campaign === c.id))}
                  </section>
                ))
              : empty(
                  "Plan your first campaign",
                  "Use New campaign to save a brief and assign work.",
                ))}
          {page === 5 && (
            <section className="panel pad">
              <div className="flex items-center justify-between mb-5">
                <button
                  aria-label="Previous month"
                  onClick={() =>
                    D(new Date(first.getFullYear(), first.getMonth() - 1, 1))
                  }
                >
                  <ChevronLeft />
                </button>
                <h3>
                  {first.toLocaleString("en", {
                    month: "long",
                    year: "numeric",
                  })}
                </h3>
                <button
                  aria-label="Next month"
                  onClick={() =>
                    D(new Date(first.getFullYear(), first.getMonth() + 1, 1))
                  }
                >
                  <ChevronRight />
                </button>
              </div>
              <div className="calendar">
                {"SMTWTFS".split("").map((d, i) => (
                  <b key={i}>{d}</b>
                ))}
                {Array.from({ length: 42 }, (_, i) => {
                  const d = new Date(
                      first.getFullYear(),
                      first.getMonth(),
                      1 - first.getDay() + i,
                      9,
                    ),
                    items = jobs.filter(
                      (j) =>
                        dayKey(new Date(j.due)) === dayKey(d) &&
                        j.state !== "Cancelled",
                    );
                  return (
                    <button
                      key={i}
                      className={
                        d.getMonth() !== first.getMonth()
                          ? "muted"
                          : dayKey(d) === dayKey(new Date())
                            ? "today"
                            : ""
                      }
                      onClick={() => show("Day schedule", { d, items })}
                    >
                      {d.getDate()}
                      {items.length > 0 && <span>{items.length}</span>}
                    </button>
                  );
                })}
              </div>
            </section>
          )}
          {page === 6 && (
            <>
              {stats}
              <Reports
                key={brand.id}
                metrics={data.metrics || []}
                campaigns={campaigns}
                edit={(s) => show("Campaign results", s)}
              />
              <section className="panel pad">
                <h3>Task volume by agent</h3>
                <p>
                  Based on the latest {jobs.length} tasks. Channel metrics above
                  are entered manually.
                </p>
                {team.map(([a]) => {
                  const count = jobs.filter((j) => j.agent === a).length;
                  return count ? (
                    <div key={a} className="metric">
                      {a} · {count}
                      <div
                        style={{ width: (count / jobs.length) * 100 + "%" }}
                      />
                    </div>
                  ) : null;
                })}
              </section>
            </>
          )}
          {page === 7 && (
            <section className="panel pad">
              {brandForm(true)}
              <button
                className="link"
                onClick={() =>
                  task({
                    kind: "audit",
                    prompt: "Analyze the saved site and competitor pages",
                  })
                }
              >
                Schedule website audit <ArrowUpRight size={16} />
              </button>
            </section>
          )}
          {page === 8 && (
            <section className="panel">
              <article>
                <b>Provider access</b>
                <p>
                  Your administrator can enable AI, media and MCP with this
                  account ID.
                </p>
                <p>{data.accountId}</p>
              </article>
              {Object.entries({
                ai: [
                  "Text generation",
                  "Set AI_MODEL, provider credentials and account access.",
                ],
                linkedin: [
                  "LinkedIn",
                  brand.connected
                    ? "Personal posting connected"
                    : "Requires LinkedIn OAuth and sharing permissions.",
                ],
                audit: [
                  "Playwright",
                  "Allowlist approved domains with AUDIT_HOSTS on web and worker.",
                ],
                image: [
                  "Images and video",
                  "Set FAL_KEY for media generation.",
                ],
                mcp: [
                  "MCP client",
                  "Configure MCP_URL and MCP_TOOL for one approved tool.",
                ],
                billing: [
                  "Subscription",
                  data.subscription ||
                    "Configure Stripe Checkout, price and webhook.",
                ],
              }).map(([k, [title, desc]]) => (
                <article key={k}>
                  <div className="flex gap-3 justify-between items-center">
                    <b>{title}</b>
                    <span className="pill">
                      {flags[k] ? "Configured" : "Setup required"}
                    </span>
                  </div>
                  <p>{desc}</p>
                  {k === "linkedin" && flags[k] && (
                    <button
                      className="link"
                      onClick={() =>
                        submit(brand.connected ? "disconnect" : "connect")
                      }
                    >
                      {brand.connected ? "Disconnect" : "Connect LinkedIn"}
                    </button>
                  )}
                  {k === "billing" && flags[k] && (
                    <div className="actions">
                      <button onClick={() => submit("billing")}>
                        Subscribe
                      </button>
                      {data.customer && (
                        <button
                          onClick={() => submit("billing", { portal: true })}
                        >
                          Billing portal
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </section>
          )}
        </div>
      </main>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) M("");
          }}
        >
          <section role="dialog" aria-modal="true" className="dialog">
            <div className="flex justify-between mb-5">
              <h3>{modal}</h3>
              <button aria-label="Close" onClick={() => M("")}>
                <X size={20} />
              </button>
            </div>
            {modal === "Switch brand" && (
              <>
                {data.brands.map((b: Row) => (
                  <button
                    key={b.id}
                    className="job"
                    onClick={() => {
                      refresh(b.id);
                      go(0);
                    }}
                  >
                    {b.name}
                    {brand.id === b.id && <Check size={17} />}
                  </button>
                ))}
                <button className="link" onClick={() => show("Add brand")}>
                  <Plus size={17} />
                  Add brand
                </button>
              </>
            )}
            {modal === "Add brand" && brandForm()}
            {modal === "Tracking link" && (
              <Tracking name={seed.name} site={brand.site} />
            )}
            {modal === "Campaign results" && (
              <form onSubmit={form("metrics", {}, "Results saved")}>
                <p>
                  Use one currency across this brand. Saving replaces results
                  for the same campaign, day and channel.
                </p>
                <label>
                  Campaign
                  <select name="campaign" defaultValue={seed.campaign}>
                    {campaigns.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="pair">
                  <label>
                    Day
                    <input
                      name="day"
                      type="date"
                      required
                      defaultValue={
                        seed.day || new Date().toISOString().slice(0, 10)
                      }
                    />
                  </label>
                  <label>
                    Channel
                    <input
                      required
                      name="channel"
                      defaultValue={seed.channel}
                      placeholder="LinkedIn"
                    />
                  </label>
                </div>
                <div className="pair">
                  {[
                    "impressions",
                    "clicks",
                    "conversions",
                    "spend",
                    "revenue",
                  ].map((key, i) => (
                    <label key={key}>
                      {key[0].toUpperCase() + key.slice(1)}
                      <input
                        type="number"
                        name={key}
                        required
                        step={i < 3 ? 1 : 0.01}
                        min="0"
                        defaultValue={seed[key] ?? 0}
                      />
                    </label>
                  ))}
                </div>
                {save("Save results")}
              </form>
            )}
            {modal === "New campaign" && (
              <form onSubmit={form("campaign", {}, "Campaign created")}>
                <label>
                  Campaign name
                  <input name="name" required maxLength={120} />
                </label>
                <label>
                  Brief
                  <textarea
                    rows={5}
                    name="brief"
                    required
                    placeholder="Audience, goals, budget and channels"
                  />
                </label>
                {save("Create campaign")}
              </form>
            )}
            {modal === "Day schedule" && (
              <>
                <p>{seed.d.toDateString()}</p>
                {list(seed.items)}
                <button
                  className="link"
                  onClick={() =>
                    task({
                      due: new Date(
                        seed.d.getTime() - seed.d.getTimezoneOffset() * 60000,
                      )
                        .toISOString()
                        .slice(0, 16),
                    })
                  }
                >
                  Add to calendar
                </button>
              </>
            )}
            {modal === "New task" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const b = Object.fromEntries(new FormData(e.currentTarget));
                  submit(
                    "task",
                    {
                      ...b,
                      kind,
                      due: b.due ? new Date(String(b.due)).toISOString() : null,
                      days: Number(b.days || 0),
                      review: b.review !== "no",
                    },
                    "Task saved",
                  );
                }}
              >
                <label>
                  Task type
                  <select
                    value={kind}
                    onChange={(e) => K(e.target.value as Kind)}
                  >
                    {Object.entries(kinds).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="pair">
                  <label>
                    Assigned to
                    <select name="agent" defaultValue={seed.agent}>
                      {team.map(([a]) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Campaign
                    <select name="campaign" defaultValue={seed.campaign}>
                      <option value="">No campaign</option>
                      {active.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {kind === "ai" && (
                  <label>
                    Second agent for revision
                    <select name="peer">
                      <option value="">None</option>
                      {team.map(([a]) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </label>
                )}
                <label>
                  {kind === "mcp"
                    ? "Tool arguments (JSON)"
                    : kind === "linkedin"
                      ? "Public post text"
                      : "Content or instructions"}
                  <textarea
                    rows={4}
                    required
                    name="prompt"
                    defaultValue={
                      seed.prompt ||
                      (kind === "audit"
                        ? "Review approved brand and competitor pages"
                        : "")
                    }
                  />
                </label>
                <div className="pair">
                  <label>
                    Schedule (local time)
                    <input
                      type="datetime-local"
                      name="due"
                      defaultValue={seed.due}
                    />
                  </label>
                  {!["manual", "linkedin", "mcp"].includes(kind) && (
                    <label>
                      Repeat
                      <select name="days">
                        <option value="0">Once</option>
                        <option value="1">Daily</option>
                        <option value="7">Weekly</option>
                      </select>
                    </label>
                  )}
                </div>
                {!["manual", "reminder"].includes(kind) && (
                  <label>
                    Workflow
                    <select name="review">
                      <option value="yes">
                        {["linkedin", "mcp"].includes(kind)
                          ? "Approve before execution"
                          : "Review generated result"}
                      </option>
                      <option value="no">Autonomous execution</option>
                    </select>
                  </label>
                )}
                {kind === "manual" ||
                kind === "reminder" ||
                (kind === "linkedin" ? brand.connected : flags[kind]) ? (
                  save(
                    kind === "manual"
                      ? "Save draft"
                      : kind === "linkedin"
                        ? "Schedule public post"
                        : "Create task",
                  )
                ) : (
                  <div className="error">
                    This service requires setup. You can still save a manual
                    draft or a reminder.
                    <button
                      className="link"
                      type="button"
                      onClick={() => go(8)}
                    >
                      View connections
                    </button>
                  </div>
                )}
              </form>
            )}
            {modal === "Task details" && current && (
              <>
                <small>
                  {current.agent} · {current.state} · {format(current.due)}
                </small>
                <h4>
                  {kinds[current.kind as Kind]}{" "}
                  {current.days
                    ? " · Repeats every " + current.days + " day(s)"
                    : ""}
                </h4>
                {current.kind !== "manual" && (
                  <p className="copy">{current.prompt}</p>
                )}
                {current.error && <p className="error">{current.error}</p>}
                {current.state === "Review" &&
                !["image", "video"].includes(current.kind) ? (
                  <form
                    onSubmit={form(
                      "decision",
                      { op: "edit", id: current.id },
                      "Draft updated",
                    )}
                  >
                    <textarea
                      name="output"
                      rows={7}
                      required
                      defaultValue={current.output}
                    />
                    {save("Save edits")}
                  </form>
                ) : (
                  result(current)
                )}
                <div className="actions">
                  {["Review", "Pending"].includes(current.state) && (
                    <button
                      onClick={() =>
                        submit(
                          "decision",
                          { op: "approve", id: current.id },
                          "Approved",
                        )
                      }
                    >
                      {current.state === "Pending"
                        ? "Approve execution"
                        : "Approve saved draft"}
                    </button>
                  )}
                  {["Review", "Pending", "Failed", "Queued"].includes(
                    current.state,
                  ) && (
                    <button
                      onClick={() =>
                        submit(
                          "decision",
                          { op: "cancel", id: current.id },
                          "Task cancelled",
                        )
                      }
                    >
                      Cancel task
                    </button>
                  )}
                  {current.state === "Failed" &&
                    !["linkedin", "mcp"].includes(current.kind) && (
                      <button
                        onClick={() =>
                          submit("decision", { op: "retry", id: current.id })
                        }
                      >
                        Retry
                      </button>
                    )}
                  {current.output && (
                    <button
                      onClick={() =>
                        task({
                          kind: "linkedin",
                          prompt: current.output,
                          campaign: current.campaign,
                        })
                      }
                    >
                      Prepare LinkedIn post
                    </button>
                  )}
                </div>
              </>
            )}
            {alert}
          </section>
        </div>
      )}
    </div>
  );
}
