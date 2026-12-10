import { expect, test } from "@playwright/test";

for (const example of [
  {
    path: "/structures/lww-register/",
    testId: "lww-register-demo",
    race: "Stamp and share the reports",
    values: [["Trail closed"], ["Trail closed"], ["Trail closed"]],
    evidence: "Timestamp 2 · Bob's write wins.",
    inputLabel: "Trail status",
    writeLabel: "Write status",
  },
  {
    path: "/structures/multi-value-register/",
    testId: "mv-register-demo",
    race: "Race Alice's and Bob's reports",
    values: [
      ["Trail closedB:1", "Trail openA:1"],
      ["Trail closedB:1", "Trail openA:1"],
      ["Trail closedB:1", "Trail openA:1"],
    ],
    evidence: "2 concurrent alternatives retained · context A:1, B:1.",
    inputLabel: "Trail status",
    writeLabel: "Write status",
  },
  {
    path: "/structures/register-map/",
    testId: "register-map-demo",
    race: "Number the three writes",
    values: [
      ["radio-channel: Channel 4", "trail-status: Trail open"],
      ["radio-channel: Channel 4", "trail-status: Trail open"],
      ["radio-channel: Channel 4", "trail-status: Trail open"],
    ],
    evidence: "Atomic: Trail open · Latest: Trail closed · 2 versions retained.",
    inputLabel: "Line value",
    writeLabel: "Submit write",
  },
]) {
  test(`${example.testId} runs its three-client authored race`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(example.path);
    const demo = page.getByTestId(example.testId);
    const race = demo.getByRole("button", { name: example.race });

    await expect(demo.locator("[data-client]")).toHaveCount(3);
    await expect(demo.getByText("Field note", { exact: true })).toHaveCount(3);
    await expect(demo.getByRole("combobox", { name: example.inputLabel })).toHaveCount(3);
    await expect(demo.getByRole("button", { name: example.writeLabel })).toHaveCount(3);
    await expect(demo.locator(".paper-note").first()).toContainText(
      "trail-status: Trail open",
    );
    await race.click();
    for (const [index, values] of example.values.entries()) {
      await expect(demo.locator("[data-register-values]").nth(index).locator("span"))
        .toHaveText(values);
    }
    await expect(demo.locator("[data-evidence]")).toHaveText(example.evidence);
    await expect(race).toBeFocused();
  });
}

test("register controls stay active while writes travel", async ({ page }) => {
  await page.goto("/structures/multi-value-register/");
  const demo = page.getByTestId("mv-register-demo");
  const alice = demo.locator('[data-client="A"]');
  const carol = demo.locator('[data-client="C"]');

  await alice.getByRole("combobox", { name: "Trail status" }).selectOption("Trail open");
  await alice.getByRole("button", { name: "Write status" }).click();
  await expect(demo.locator(".register-operation-pulse")).toContainText("Trail open");
  await expect(carol.getByRole("button", { name: "Write status" })).toBeEnabled();
  await carol.getByRole("combobox", { name: "Trail status" }).selectOption("Inspect bridge");
  await carol.getByRole("button", { name: "Write status" }).click();
  await expect(demo.locator("[data-register-values] span")).toHaveCount(6, {
    timeout: 10_000,
  });
});

test("register replicas update after the shared write arrives", async ({ page }) => {
  await page.goto("/structures/multi-value-register/");
  const demo = page.getByTestId("mv-register-demo");
  const alice = demo.locator('[data-client="A"]');

  await alice.getByRole("combobox", { name: "Trail status" }).selectOption("Trail open");
  await alice.getByRole("button", { name: "Write status" }).click();
  await expect(demo.locator(".register-operation-pulse.shared").first()).toBeVisible();
  await expect(demo.locator("[data-register-values] span")).toHaveText([
    "Trail openA:1",
  ]);

  await expect(demo.locator("[data-register-values] span")).toHaveText([
    "Trail openA:1",
    "Trail openA:1",
    "Trail openA:1",
  ], { timeout: 10_000 });
});

test("MvRegister displays causal context and lets Carol resolve both observed siblings", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/structures/multi-value-register/");
  const demo = page.getByTestId("mv-register-demo");
  const resolve = demo.getByRole("button", { name: "Resolve as Carol: Inspect bridge" });

  await expect(resolve).toBeDisabled();
  await expect(demo.locator("[data-causal-context]")).toHaveText(["None", "None", "None"]);

  await demo.getByRole("button", { name: "Race Alice's and Bob's reports" }).click();
  await expect(demo.locator("[data-causal-context]")).toHaveText(["A:1, B:1", "A:1, B:1", "A:1, B:1"]);
  await expect(resolve).toBeEnabled();

  await resolve.click();
  for (const replica of await demo.locator("[data-register-values]").all()) {
    await expect(replica.locator("span")).toHaveText(["Inspect bridgeC:1"]);
  }
  await expect(demo.locator("[data-causal-context]")).toHaveText([
    "A:1, B:1, C:1",
    "A:1, B:1, C:1",
    "A:1, B:1, C:1",
  ]);
  await expect(demo.locator("[data-evidence]")).toHaveText(
    "1 value retained (C:1) · context A:1, B:1, C:1.",
  );
  await expect(resolve).toBeDisabled();
});

test("register lessons remain useful without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const [path, heading, testId] of [
      ["/structures/lww-register/", "LWWRegister", "lww-register-demo"],
      ["/structures/multi-value-register/", "MvRegister", "mv-register-demo"],
      ["/structures/register-map/", "RegisterMap", "register-map-demo"],
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
      const demo = page.getByTestId(testId);
      await expect(demo.locator("[data-client]")).toHaveCount(3);
      await expect(demo.getByRole("button").first()).toBeDisabled();
      await expect(demo).toContainText("Enable JavaScript to run the demo");
    }
  } finally {
    await context.close();
  }
});

test("register facts leave room for the demo", async ({ page }) => {
  for (const [path, testId] of [
    ["/structures/lww-register/", "lww-register-demo"],
    ["/structures/multi-value-register/", "mv-register-demo"],
    ["/structures/register-map/", "register-map-demo"],
  ]) {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const facts = (await page.locator(".register-lesson > .structure-facts").boundingBox())!;
      const demo = (await page.getByTestId(testId).boundingBox())!;
      expect(demo.y).toBeGreaterThanOrEqual(facts.y + facts.height);
      for (const callout of await page.locator(".register-lesson > section:first-of-type .term-callout").all()) {
        const box = await callout.boundingBox();
        if (box) expect(demo.y).toBeGreaterThanOrEqual(box.y + box.height);
      }
      expect(await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )).toBe(0);
    }
  }
});

test("MvRegister notebook values show superscript write identities", async ({ page }) => {
  await page.goto("/structures/multi-value-register/");
  const table = page.getByRole("table", { name: "MvRegister notebooks at each step" });
  await expect(table.locator("tbody sup")).toHaveText([
    "A:1", "A:1", "B:1",
    "B:1", "A:1", "B:1",
    "A:1", "B:1",
  ]);
  await expect(table.locator("tbody td code")).toHaveCount(0);
});

test("RegisterMap distinguishes seen and assigned sequence numbers", async ({ page }) => {
  await page.goto("/structures/register-map/");
  const table = page.getByRole("table", { name: "RegisterMap read policies" });
  const rows = table.locator("tbody tr");
  await expect(rows.nth(0).locator("th, td")).toHaveText([
    "Alice: trail-status = Trail open", "0", "1", "Trail open", "Trail open",
  ]);
  await expect(rows.nth(1).locator("th, td")).toHaveText([
    "Bob: trail-status = Trail closed", "0", "2", "Trail open", "Trail closed",
  ]);
  await expect(rows.nth(2).locator("th, td")).toHaveText([
    "Carol: radio-channel = Channel 4", "0", "3", "Channel 4", "Channel 4",
  ]);
  await expect(rows.nth(3).locator("th, td")).toHaveText([
    "Carol: trail-status = Inspect bridge", "3", "4", "Inspect bridge", "Inspect bridge",
  ]);
  await expect(page.getByRole("complementary", { name: "Alternative perspective" }))
    .toContainText("similar to a CRDT dot and causal context");
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )).toBe(0);
  }
});

test("RegisterMap lets a caught-up write replace the atomic value", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/structures/register-map/");
  const demo = page.getByTestId("register-map-demo");
  await demo.getByRole("button", { name: "Number the three writes" }).click();
  const followUp = demo.getByRole("button", { name: "Submit Carol's caught-up write" });
  await expect(followUp).toBeEnabled();
  await followUp.click();
  await expect(demo.locator("[data-evidence]")).toHaveText(
    "Atomic: Inspect bridge · Latest: Inspect bridge · 1 version retained.",
  );
  for (const replica of await demo.locator("[data-register-values]").all()) {
    await expect(replica.locator("span")).toHaveText([
      "radio-channel: Channel 4",
      "trail-status: Inspect bridge",
    ]);
  }
  await expect(demo.locator("[data-history] li").first()).toContainText(
    "SN 4 · Carol wrote trail-status: Inspect bridge",
  );
});

test("the register family links every dedicated lesson", async ({ page }) => {
  await page.goto("/structures/registers/");
  await expect(page.getByRole("link", { name: "Open the LWWRegister lesson" }))
    .toHaveAttribute("href", "/structures/lww-register/");
  await expect(page.getByRole("link", { name: "Open the MvRegister lesson" }))
    .toHaveAttribute("href", "/structures/multi-value-register/");
  await expect(page.getByRole("link", { name: "Open the RegisterMap lesson" }))
    .toHaveAttribute("href", "/structures/register-map/");
});

test("reset restores an empty register room", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/structures/lww-register/");
  const demo = page.getByTestId("lww-register-demo");
  await demo.getByRole("button", { name: "Stamp and share the reports" }).click();
  await demo.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(demo.locator("[data-register-values] span")).toHaveCount(0);
  await expect(demo.locator("[data-evidence]")).toHaveText(
    "No stamped write yet.",
  );
});
