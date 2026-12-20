import { chromium } from "playwright";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
const url = process.env.TEST_URL || "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
});
const errors = [];
await mkdir("test-output", { recursive: true });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(12000);
    const email = randomUUID() + "@example.com",
      password = randomUUID();
    const btn = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    const fill = (name, value) =>
      page.locator('[name="' + name + '"]').fill(value);
    const see = (text) =>
      page.getByText(text, { exact: true }).first().waitFor();
    const shot = async (name) => {
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        name + " overflow",
      );
      await page.screenshot({
        path: "test-output/" + name + width + ".png",
        fullPage: true,
      });
    };
    const nav = async (name) => {
      if (width < 1000) await btn("Menu");
      await btn(name);
    };
    await page.goto(url);
    await see("Create your account");
    await page.evaluate(() => document.fonts.ready);
    await shot("register");
    await fill("email", email);
    await fill("password", password);
    await btn("Create account");
    await fill("name", "Juniper Studio");
    await fill("site", "https://example.com");
    await btn("Create workspace");
    await see("Recent activity").catch(async (e) => {
      console.error(await page.locator("body").innerText());
      throw e;
    });
    await shot("overview");
    await nav("Campaigns");
    await btn("New campaign");
    await fill("name", "Spring launch");
    await fill("brief", "Grow signups through a weekly newsletter");
    await btn("Create campaign");
    await btn("Add task");
    await page
      .locator("dialog select,[role=dialog] select")
      .first()
      .selectOption("manual");
    await fill("prompt", "First draft");
    await btn("Save draft");
    await see("First draft");
    await page.getByText("First draft").first().click();
    await fill("output", "Revised content");
    await btn("Save edits");
    await see("Draft updated");
    await page.getByText("Revised content").first().click();
    await btn("Approve saved draft");
    await see("Completed");
    await page.locator(".pill.Approved").waitFor();
    await btn("New task");
    await page.locator("[role=dialog] select").first().selectOption("reminder");
    await fill("prompt", "Check launch");
    await btn("Create task");
    await page.locator(".pill.Complete").first().waitFor({ timeout: 35000 });
    await page.reload();
    await see("Recent activity").catch(async (e) => {
      console.error(await page.locator("body").innerText());
      throw e;
    });
    await see("Check launch");
    await shot("activity");
    for (const tab of [
      "Team chat",
      "AI team",
      "Agent feed",
      "Campaigns",
      "Calendar",
      "Analytics",
      "Brand memory",
      "Connections",
    ]) {
      await nav(tab);
      await page.getByRole("heading", { name: tab, exact: true }).waitFor();
      await shot(tab);
    }
    await nav("Analytics");
    await btn("Record results");
    await fill("channel", "Newsletter");
    await fill("clicks", "15");
    await fill("impressions", "100");
    await btn("Save results");
    await see("15.00%");
    await nav("Brand memory");
    await fill("memory", "Concise, warm");
    await btn("Save changes");
    await see("Recent activity").catch(async (e) => {
      console.error(await page.locator("body").innerText());
      throw e;
    });
    if (width < 1000) await btn("Menu");
    await page.locator(".brand").click();
    await btn("Add brand");
    await fill("name", "Second business");
    await fill("site", "https://example.org");
    await btn("Create workspace");
    await see("No tasks here yet");
    if (width < 1000) await btn("Menu");
    await page.locator(".brand").click();
    await btn("Juniper Studio");
    await see("Check launch");
    const state = await page.evaluate(async () =>
      (await fetch("/api/state")).json(),
    );
    assert.equal(state.brand.memory, "Concise, warm");
    assert.equal(state.metrics[0].clicks, 15);
    assert.equal(state.campaigns[0].name, "Spring launch");
    assert.equal(
      state.jobs.find((j) => j.state === "Approved").output,
      "Revised content",
    );
    const request = async (path, data) =>
      page.evaluate(
        async ([p, d]) =>
          (
            await fetch("/api/" + p, {
              method: "POST",
              body: JSON.stringify(d),
              headers: { "Content-Type": "application/json" },
            })
          ).status,
        [path, data],
      );
    assert.equal(
      await request("task", {
        brand: state.brand.id,
        kind: "ai",
        prompt: "Check",
        agent: "Marketing Manager",
      }),
      400,
    );
    await nav("Sign out");
    await btn("Sign in");
    await fill("email", email);
    await fill("password", password);
    await btn("Sign in");
    await see("Check launch");
    await request("logout", {});
    await request("register", {
      email: randomUUID() + "@example.com",
      password,
    });
    assert.equal(
      await request("campaign", {
        brand: state.brand.id,
        name: "Isolation",
        brief: "Must fail",
      }),
      403,
    );
    await page.close();
    console.log(width, "passed");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
