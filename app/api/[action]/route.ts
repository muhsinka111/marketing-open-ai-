import { NextRequest, NextResponse } from "next/server";
import { scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import Stripe from "stripe";
import { one, rows, env, token, digest, config, seal } from "../../../lib/db";
import { team } from "../../../lib/team";
const home = env.APP_URL!,
  callback = home + "/api/callback";
const json = NextResponse.json;
const fail = (error: string, status = 400) => json({ error }, { status });
const id = z.uuid(),
  short = z.string().trim().min(1).max(120),
  long = z.string().trim().min(1).max(16000);
const hash = async (pass: string, salt: string) =>
  (await promisify(scrypt)(pass, salt, 64)) as Buffer;
async function handle(req: NextRequest) {
  const action = req.nextUrl.pathname.split("/").pop(),
    q = req.nextUrl.searchParams;
  const post = req.method === "POST";
  if (action === "health" && !post) {
    await one("select id from accounts limit 1");
    return json({ ok: true });
  }
  if (action === "stripe" && post && config().billing) {
    const stripe = new Stripe(env.STRIPE_SECRET_KEY!);
    let event;
    try {
      event = stripe.webhooks.constructEvent(
        await req.text(),
        req.headers.get("stripe-signature")!,
        env.STRIPE_WEBHOOK_SECRET!,
      );
    } catch {
      return fail("Invalid signature");
    }
    if (event.type.startsWith("customer.subscription.")) {
      const sub = event.data.object as Stripe.Subscription;
      await rows(
        "insert into subscriptions select $1,id,$2,$3 from accounts where customer=$4 on conflict(id) do update set status=excluded.status,updated=excluded.updated where subscriptions.updated<=excluded.updated",
        sub.id,
        sub.status,
        event.created,
        sub.customer,
      );
    }
    return json({ received: true });
  }
  if (
    post &&
    (req.headers.get("origin") !== home ||
      !req.headers.get("content-type")?.startsWith("application/json"))
  )
    return fail("Check application origin", 403);
  if (!post && !["state", "callback"].includes(action!))
    return fail("Method not allowed", 405);
  const b = post ? await req.json() : {};
  const session = digest(req.cookies.get("mk")?.value || "");
  if (action === "register" || action === "login") {
    const email = z.email().max(254).parse(b.email).toLowerCase(),
      pass = z.string().min(10).max(256).parse(b.password);
    const rate = await one(
      "insert into attempts values($1,1,now()+interval '10 minutes') on conflict(key) do update set hits=case when attempts.expires<now() then 1 else attempts.hits+1 end,expires=case when attempts.expires<now() then excluded.expires else attempts.expires end returning hits",
      digest(email),
    );
    if (rate.hits > 15) return fail("Try again in ten minutes", 429);
    let account = await one("select * from accounts where email=$1", email);
    const salt = account?.password.split(".")[0] || token(),
      key = await hash(pass, salt);
    if (action === "register") {
      if (account)
        return fail("Unable to register this address. Try signing in.");
      account = await one(
        "insert into accounts(email,password) values($1,$2) returning id",
        email,
        salt + "." + key.toString("hex"),
      );
    } else if (
      !account ||
      !timingSafeEqual(key, Buffer.from(account.password.split(".")[1], "hex"))
    )
      return fail("Check your email and password");
    const t = token();
    await rows(
      "insert into sessions(token,owner) values($1,$2)",
      digest(t),
      account.id,
    );
    const res = json({ ok: true });
    res.cookies.set("mk", t, {
      httpOnly: true,
      sameSite: "lax",
      secure: home.startsWith("https:"),
      maxAge: 1209600,
      path: "/",
    });
    return res;
  }
  if (action === "logout") {
    await rows("delete from sessions where token=$1", session);
    const res = json({});
    res.cookies.delete("mk");
    return res;
  }
  const user = await one(
    "select a.* from accounts a join sessions s on a.id=s.owner where s.token=$1 and s.expires>now()",
    session,
  );
  if (!user) return action === "state" ? json({}) : fail("Sign in again", 401);
  const flags = config();
  const authorized = env.PROVIDER_ACCOUNT_IDS?.split(",").includes(user.id);
  if (!authorized) flags.ai = flags.image = flags.video = flags.mcp = false;
  if (action === "state") {
    const brands = await rows(
      "select b.*,coalesce(c.expires>now(),false) connected from brands b left join channels c on c.brand=b.id where b.owner=$1 order by b.created",
      user.id,
    );
    const brand = brands.find((x) => x.id === q.get("brand")) || brands[0];
    const jobs = brand
      ? await rows(
          "select * from jobs where brand=$1 order by created desc limit 300",
          brand.id,
        )
      : [];
    const campaigns = brand
      ? await rows(
          "select * from campaigns where brand=$1 order by created desc",
          brand.id,
        )
      : [];
    const sub = await one(
      "select status from subscriptions where owner=$1 order by updated desc limit 1",
      user.id,
    );
    return json({
      email: user.email,
      accountId: user.id,
      metrics: brand
        ? await rows(
            "select campaign,to_char(day,'YYYY-MM-DD') as day,channel,impressions,clicks,conversions,spend,revenue from metrics where brand=$1 order by day desc",
            brand.id,
          )
        : [],
      brands,
      brand,
      jobs,
      campaigns,
      flags,
      subscription: sub?.status,
      customer: !!user.customer,
    });
  }
  if (action === "billing" && flags.billing) {
    const stripe = new Stripe(env.STRIPE_SECRET_KEY!);
    let customer = user.customer;
    if (!customer) {
      customer = (
        await stripe.customers.create(
          { email: user.email },
          { idempotencyKey: user.id },
        )
      ).id;
      await rows(
        "update accounts set customer=$1 where id=$2",
        customer,
        user.id,
      );
    }
    if (b.portal)
      return json({
        url: (
          await stripe.billingPortal.sessions.create({
            customer,
            return_url: home,
          })
        ).url,
      });
    if (
      await one(
        "select id from subscriptions where owner=$1 and status in ('active','trialing','past_due')",
        user.id,
      )
    )
      return fail("Manage your current subscription in the portal.");
    return json({
      url: (
        await stripe.checkout.sessions.create({
          customer,
          mode: "subscription",
          line_items: [{ price: env.STRIPE_PRICE_ID!, quantity: 1 }],
          success_url: home,
          cancel_url: home,
        })
      ).url,
    });
  }
  if (action === "callback" && flags.linkedin) {
    const link = await one(
      "delete from oauth where state=$1 and expires>now() and brand in(select id from brands where owner=$2) returning brand",
      q.get("state"),
      user.id,
    );
    const back = (ok = false) =>
      NextResponse.redirect(
        home + "/?linkedin=" + (ok ? "connected" : "failed"),
      );
    if (!link || !q.get("code")) return back();
    const t = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: q.get("code")!,
        redirect_uri: callback,
        client_id: env.LINKEDIN_CLIENT_ID!,
        client_secret: env.LINKEDIN_CLIENT_SECRET!,
      }),
    }).then((r) => r.json());
    if (!t.access_token) return back();
    const info = await fetch("https://api.linkedin.com/v2/userinfo", {
      headers: { Authorization: "Bearer " + t.access_token },
    }).then((r) => r.json());
    if (!info.sub) return back();
    await rows(
      "insert into channels values($1,$2,$3,now()+$4*interval '1 second') on conflict(brand) do update set token=excluded.token,person=excluded.person,expires=excluded.expires",
      link.brand,
      seal(t.access_token),
      info.sub,
      t.expires_in,
    );
    return back(true);
  }
  if (action === "brand") {
    const name = short.parse(b.name),
      site = z
        .url({ protocol: /^https$/ })
        .max(512)
        .parse(b.site);
    if (new URL(site).username || new URL(site).password)
      return fail("Use a public URL");
    if (!b.brand)
      return json(
        await one(
          "insert into brands(owner,name,site) values($1,$2,$3) returning id",
          user.id,
          name,
          site,
        ),
      );
    const result = await one(
      "update brands set name=$1,site=$2,memory=$3,rivals=$4 where id=$5 and owner=$6 returning id",
      name,
      site,
      z.string().max(16000).parse(b.memory),
      z.string().max(2000).parse(b.rivals),
      id.parse(b.brand),
      user.id,
    );
    return result ? json(result) : fail("Brand unavailable");
  }
  const brand = await one(
    "select * from brands where id=$1 and owner=$2",
    id.parse(b.brand),
    user.id,
  );
  if (!brand) return fail("Brand unavailable", 403);
  const bid = brand.id;
  if (action === "connect" && flags.linkedin) {
    const state = token();
    await rows("insert into oauth(state,brand) values($1,$2)", state, bid);
    return json({
      url:
        "https://www.linkedin.com/oauth/v2/authorization?" +
        new URLSearchParams({
          state,
          client_id: env.LINKEDIN_CLIENT_ID!,
          redirect_uri: callback,
          response_type: "code",
          scope: "openid profile w_member_social",
        }),
    });
  }
  if (action === "disconnect") {
    await rows("delete from channels where brand=$1", bid);
    return json({});
  }
  if (action === "campaign") {
    await rows(
      "insert into campaigns(brand,name,brief) values($1,$2,$3)",
      bid,
      short.parse(b.name),
      long.parse(b.brief),
    );
    return json({});
  }
  if (action === "metrics") {
    const campaign = id.parse(b.campaign);
    if (
      !(await one(
        "select id from campaigns where id=$1 and brand=$2",
        campaign,
        bid,
      ))
    )
      return fail("Choose a campaign");
    const count = z.coerce.number().int().min(0).max(2147483647);
    const amount = z.coerce.number().min(0).max(99999999999);
    const values = z
      .object({
        impressions: count,
        clicks: count,
        conversions: count,
        spend: amount,
        revenue: amount,
      })
      .parse(b);
    await rows(
      "insert into metrics values($1,$2,$3,$4,$5,$6,$7,$8,$9) on conflict(brand,campaign,day,channel) do update set impressions=excluded.impressions,clicks=excluded.clicks,conversions=excluded.conversions,spend=excluded.spend,revenue=excluded.revenue",
      bid,
      campaign,
      z.iso.date().parse(b.day),
      short.parse(b.channel).toLowerCase(),
      values.impressions,
      values.clicks,
      values.conversions,
      values.spend,
      values.revenue,
    );
    return json({});
  }
  if (action === "archive") {
    await rows(
      "update campaigns set status=case when status='Active' then 'Archived' else 'Active' end where brand=$1 and id=$2",
      bid,
      id.parse(b.id),
    );
    return json({});
  }
  if (action === "task") {
    const kind = z
      .enum([
        "ai",
        "manual",
        "audit",
        "video",
        "image",
        "mcp",
        "linkedin",
        "reminder",
      ])
      .parse(b.kind);
    if (kind !== "manual" && kind !== "reminder" && !flags[kind])
      return fail("Configure this service in Connections first.");
    if (
      kind === "linkedin" &&
      !(await one(
        "select 1 from channels where brand=$1 and expires>now()",
        bid,
      ))
    )
      return fail("Connect LinkedIn first.");
    const agent = z.enum(team.map((t) => t[0])).parse(b.agent),
      prompt = long.parse(b.prompt);
    const due = b.due ? z.iso.datetime().parse(b.due) : new Date();
    const review = b.review !== false,
      days = z
        .union([z.literal(0), z.literal(1), z.literal(7)])
        .parse(b.days ?? 0);
    if (days && ["linkedin", "manual", "mcp"].includes(kind))
      return fail("This task must run once.");
    const state =
      kind === "manual"
        ? "Review"
        : review && ["linkedin", "mcp"].includes(kind)
          ? "Pending"
          : "Queued";
    if (
      b.campaign &&
      !(await one(
        "select 1 from campaigns where brand=$1 and id=$2",
        bid,
        id.parse(b.campaign),
      ))
    )
      return fail("Invalid campaign");
    return json(
      await one(
        "insert into jobs(brand,campaign,kind,agent,prompt,state,due,days,review,peer,output) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) returning id",
        bid,
        b.campaign || null,
        kind,
        agent,
        prompt,
        state,
        due,
        days,
        review,
        b.peer ? z.enum(team.map((t) => t[0])).parse(b.peer) : "",
        kind === "manual" ? prompt : "",
      ),
    );
  }
  if (action === "decision") {
    const op = z.enum(["approve", "cancel", "edit", "retry"]).parse(b.op);
    const sql = {
      approve:
        "state=case when state='Pending' then 'Queued' else 'Approved' end where state in ('Pending','Review')",
      cancel:
        "state='Cancelled' where state in ('Queued','Review','Pending','Failed')",
      edit: "output=$3 where state='Review' and kind not in ('image','video')",
      retry:
        "state='Queued',error='',due=now() where state='Failed' and kind not in ('linkedin','mcp')",
    }[op];
    const result = await one(
      "update jobs set " + sql + " and brand=$1 and id=$2 returning id",
      bid,
      id.parse(b.id),
      ...(op === "edit" ? [long.parse(b.output)] : []),
    );
    return result ? json(result) : fail("This action is no longer available");
  }
  return fail("Unavailable action");
}
async function route(req: NextRequest) {
  try {
    return await handle(req);
  } catch (e) {
    if (e instanceof z.ZodError)
      return fail(
        "Check " + e.issues[0].path.join(".") + " — " + e.issues[0].message,
      );
    console.error("Request failed", e instanceof Error ? e.name : "unknown");
    return fail(
      "Request failed. Check service configuration and try again.",
      500,
    );
  }
}
export { route as GET, route as POST };
