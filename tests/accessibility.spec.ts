import { expect, test, type Locator, type Page } from "@playwright/test";
import { replicaLabel } from "../src/lib/lab/present-frame";

const labs = [
  { route: "dots-and-causal-context", edit: "Add camera at A", queue: "Add camera at A" },
  { route: "local-history", edit: "Local event at A", queue: "Send from A to B" },
  { route: "partial-order", edit: "Local event at A", queue: "Send from A to B" },
  { route: "lamport-clocks", edit: "Local event at A", queue: "Send from A to B" },
  { route: "vector-clocks", edit: "Local event at A", queue: "Send from A to B" },
  { route: "multi-value-registers", edit: "Write Trail open at A", queue: "Write Trail open at A" },
  { route: "observed-remove-sets", edit: "Add camera at A", queue: "Add camera at A" },
] as const;

test("hiker identity and causal state do not rely on color", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/atlas/dots-and-causal-context/");
  const lab = page.getByTestId("causal-lab");
  for (const [id, shape] of [["A", "circle"], ["B", "diamond"]]) {
    const replica = lab.getByRole("region", { name: replicaLabel(id), exact: true });
    await expect(replica).toContainText(id);
    await expect(replica).toHaveAttribute("data-station-shape", shape);
    const heading = replica.locator("h3");
    await expect.poll(() => heading.evaluate((element) =>
      parseFloat(getComputedStyle(element, "::before").width))).toBeGreaterThan(0);
    const mark = await heading.evaluate((element) => {
      const style = getComputedStyle(element, "::before");
      return { radius: style.borderRadius, transform: style.transform };
    });
    if (id === "A") expect(mark.radius).toBe("50%");
    else expect(mark.transform).not.toBe("none");
  }
  await expect(lab.getByText("circle station")).toHaveCount(0);
  await lab.getByRole("button", { name: "Add camera at A", exact: true }).click();
  await lab.getByRole("button", { name: "Add camera at B", exact: true }).click();
  await expect(lab.getByRole("region", { name: "Vector comparison" })).toContainText("A and B are concurrent");
  await expect(lab.getByRole("region", { name: "Invariant checks" })).toContainText("Converged: no");
  await lab.getByRole("button", { name: "Partition A and B", exact: true }).click();
  await expect(lab.getByText("Partition active", { exact: true })).toBeVisible();
  const route = lab.locator('.lab-connection [data-route-state="partitioned"]');
  await expect(route).toHaveAttribute("data-line-style", "broken");
  await expect(route).toHaveCSS("stroke-dasharray", "6px, 4px");
  await expect(route.locator(".lab-route-break")).toBeVisible();
  await lab.getByRole("button", { name: "Heal A and B", exact: true }).click();
  await expect(lab.locator('.lab-connection [data-route-state="open"]'))
    .toHaveAttribute("data-line-style", "solid");
  await expect(lab.locator(".lab-route-break")).toHaveCount(0);
});

for (const width of [390, 1440]) {
  test(`Tab traverses the lesson in document order at ${width}px without wrapping`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/atlas/dots-and-causal-context/");
    const lab = page.getByTestId("causal-lab");
    await lab.getByRole("button", { name: "Add camera at A", exact: true }).click();
    await lab.getByRole("button", { name: "Add camera at B", exact: true }).click();
    const stops = lab.locator("button:enabled:visible, summary:visible");
    const sections: string[] = [];
    await stops.first().focus();
    for (const stop of await stops.all()) {
      await expect(stop).toBeFocused();
      const section = await stop.evaluate((element) =>
        element.closest("nav, section")?.getAttribute("aria-label"));
      if (section && sections.at(-1) !== section) sections.push(section);
      await page.keyboard.press("Tab");
    }
    expect(sections).toEqual(width < 1024
      ? ["Guided run", "Lesson controls", "Queued messages"]
      : ["Guided run", "Lesson controls", "Queued messages", "Trace navigation", "Trace history", "State inspector"]);
    const references = page.locator(".sheet-references");
    const related = page.getByRole("navigation", { name: "Related sheets", exact: true });
    expect(await related.evaluate((element) => {
      const inspector = document.querySelector(".lab-inspector")!;
      return Boolean(inspector.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING);
    })).toBe(true);
    // The only proof sheet has no related destinations yet; do not create a dead Tab stop.
    await expect(related).toContainText("No related sheets");
    await expect(related.locator("a, button, [tabindex]")).toHaveCount(0);
    const remaining = page.locator(".sheet-continuation :is(a[href], [tabindex='0']), .sheet-end a[href]");
    for (const stop of await remaining.all()) {
      await expect(stop).toBeFocused();
      await page.keyboard.press("Tab");
    }
    await expect(references.getByRole("link").first()).toBeVisible();
  });
}

test("replicas and messages do not rely on color alone", async ({ page }) => {
  await page.goto("/atlas/dots-and-causal-context/");
  const lab = page.getByTestId("causal-lab");
  for (const id of ["A", "B"]) {
    await expect(lab.getByRole("region", { name: replicaLabel(id), exact: true })
      .getByRole("heading", { name: replicaLabel(id), exact: true })).toBeVisible();
  }
  await lab.getByRole("button", { name: "Add camera at A", exact: true }).click();
  await lab.getByRole("button", { name: "Add camera at B", exact: true }).click();
  const messages = lab.getByRole("list", { name: "Messages in flight", exact: true });
  await expect(messages.getByRole("listitem")).toHaveCount(2);
  for (const [index, from, to] of [[0, "A", "B"], [1, "B", "A"]] as const) {
    const message = messages.getByRole("listitem").nth(index);
    await expect(message.getByText(`From ${from}`, { exact: true })).toBeVisible();
    await expect(message.getByText(`To ${to}`, { exact: true })).toBeVisible();
    await expect(message.getByRole("button", { name: `Deliver m${index + 1} from ${from} to ${to}`, exact: true }))
      .toHaveAccessibleDescription("Ready for delivery");
  }
});

for (const lesson of labs) {
  test(`${lesson.route}: an engine error preserves the last valid state and permits recovery`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/atlas/${lesson.route}/`);
    const lab = page.getByTestId("causal-lab");
    await lab.getByRole("button", { name: lesson.queue, exact: true }).click();
    await lab.getByRole("button", { name: "Partition A and B", exact: true }).click();
    const replicas = lab.getByRole("region", { name: /^\w+ \([ABC]\)$/ });
    const inspector = lab.getByRole("region", { name: "State inspector", exact: true }).locator("pre");
    const messages = lab.getByRole("list", { name: "Messages in flight", exact: true }).locator("dl");
    const history = lab.getByRole("navigation", { name: "Trace history", exact: true });
    const before = {
      replicas: await replicas.allTextContents(),
      inspector: await inspector.allTextContents(),
      messages: await messages.allTextContents(),
      history: await history.allTextContents(),
    };
    const deliver = lab.getByRole("button", { name: "Deliver m1 from A to B", exact: true });
    const attemptedAction = await deliver.getAttribute("data-control");
    await expect(deliver).toBeDisabled();
    await expect(deliver).toHaveAccessibleDescription(/active partition/);
    // A stale action must reach the real engine without weakening the disabled control.
    await deliver.evaluate((button: HTMLButtonElement) => {
      button.disabled = false;
      button.click();
    });
    const alert = lab.getByRole("alert");
    await expect(alert).toBeVisible();
    await expect(alert).toContainText(attemptedAction!);
    await expect(alert).toContainText((await lab.getAttribute("scenario"))!);
    await expect(alert).toContainText("message crosses an active partition");
    await expect(alert).toContainText("Last valid frame: 2");
    expect(await replicas.allTextContents()).toEqual(before.replicas);
    expect(await inspector.allTextContents()).toEqual(before.inspector);
    expect(await messages.allTextContents()).toEqual(before.messages);
    expect(await history.allTextContents()).toEqual(before.history);
    await expect(lab.getByText("Frame 2 of 2", { exact: true })).toBeVisible();
    await expect(lab.getByRole("status")).toBeEmpty();
    await expect(lab.getByRole("region", { name: "Invariant checks", exact: true })).toBeHidden();
    await expect(deliver).toBeDisabled();
    await lab.getByRole("button", { name: "Heal A and B", exact: true }).click();
    await expect(alert).toBeHidden();
    await expect(lab.getByRole("region", { name: "Invariant checks", exact: true })).toBeVisible();
    await deliver.click();
    await expect(lab.getByText("Frame 4 of 4", { exact: true })).toBeVisible();
    await expect(deliver).toHaveCount(0);
  });
}

async function tabTo(page: Page, target: Locator): Promise<void> {
  // Bound traversal by the actual page, not a stale number of preceding links.
  const limit = await page.locator("a[href], button, summary, input, select, textarea, [tabindex]").count();
  for (let step = 0; step <= limit; step++) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  await expect(target).toBeFocused();
}

test("history delivery descriptions explain the return-to-latest restriction", async ({ page }) => {
  await page.goto("/atlas/dots-and-causal-context/");
  const lab = page.getByTestId("causal-lab");
  await lab.getByRole("button", { name: "Add camera at A", exact: true }).click();
  await lab.getByRole("button", { name: "Partition A and B", exact: true }).click();
  await lab.getByRole("button", { name: "Heal A and B", exact: true }).click();
  const deliver = lab.getByRole("button", { name: "Deliver m1 from A to B", exact: true });
  for (let step = 0; step < 2; step++) {
    await lab.getByRole("button", { name: "Back", exact: true }).click();
    await expect(deliver).toBeDisabled();
    await expect(deliver).toHaveAccessibleDescription(/Return to the latest frame to change state/);
  }
  await lab.getByRole("button", { name: "Forward", exact: true }).click();
  await lab.getByRole("button", { name: "Forward", exact: true }).click();
  await expect(deliver).toBeEnabled();
  await expect(deliver).toHaveAccessibleDescription("Ready for delivery");
});

test("lab controls work by keyboard and keep focus through updates", async ({ page }) => {
  await page.goto("/atlas/dots-and-causal-context/");
  const add = page.getByRole("button", { name: "Add camera at A", exact: true });
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
  await tabTo(page, add);
  await expect(add).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toContainText("A created dot A:1");
  await expect(add).toBeFocused();
  await expect(add).toHaveCSS("outline-style", "solid");
  await expect(add).toHaveCSS("outline-width", "3px");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Remove camera at A", exact: true })).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByRole("status")).toContainText("Removed 1 observed dots");
  const deliver = page.getByRole("button", { name: "Deliver m1 from A to B", exact: true });
  await tabTo(page, deliver);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Queued messages" })).toBeFocused();
  await tabTo(page, page.getByRole("button", { name: "Inspect m2:A:B", exact: true }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Inspect m2:A:B", exact: true })).toBeFocused();
  await tabTo(page, page.getByRole("button", { name: "Back", exact: true }));
  await page.keyboard.press("Enter");
  await tabTo(page, page.getByRole("button", { name: "Frame 3: deliver m1:A:B", exact: true }));
  await page.keyboard.press("Enter");
  const inspector = page.getByRole("region", { name: "State inspector" });
  await tabTo(page, inspector.locator("summary").first());
  await page.keyboard.press("Enter");
  await expect(inspector.locator("details").first()).toHaveAttribute("open", "");
  await tabTo(page, page.locator(".sheet-references").getByRole("link").first());
  const related = page.getByRole("navigation", { name: "Related sheets", exact: true });
  await expect(related).toContainText("No related sheets");
  await expect(related.getByRole("link")).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Next in the structure-first trail" }))
    .toHaveCount(0);
});

for (const lesson of labs) {
  test(`${lesson.route}: reduced motion advances one recorded frame and preference changes stop playback`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/atlas/${lesson.route}/`);
    const lab = page.getByTestId("causal-lab");
    await lab.getByRole("button", { name: lesson.edit, exact: true }).click();
    const announcement = await lab.getByRole("status").innerText();
    await lab.getByRole("button", { name: lesson.edit, exact: true }).click();
    await lab.getByRole("button", { name: "Frame 0: initial", exact: true }).click();
    await page.clock.install({ time: new Date(0) });
    await page.clock.pauseAt(new Date(1000));
    await lab.getByRole("button", { name: "Next recorded frame", exact: true }).click();
    await page.clock.runFor(2700);
    await expect(lab.getByText("Frame 1 of 2", { exact: true })).toBeVisible();
    await expect(lab.getByRole("status")).toContainText(announcement);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await lab.getByRole("button", { name: "Play", exact: true }).click();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(lab.getByRole("button", { name: "Next recorded frame", exact: true })).toBeVisible();
    await page.clock.runFor(2700);
    await expect(lab.getByText("Frame 1 of 2", { exact: true })).toBeVisible();
  });

  test(`${lesson.route}: reduced motion disables transitions without changing recorded state`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/atlas/${lesson.route}/`);
    const lab = page.getByTestId("causal-lab");
    await expect(lab).toHaveAttribute("data-motion", "reduced");
    await lab.getByRole("button", { name: lesson.edit, exact: true }).click();
    const records = lab.locator(".lab-inspector pre");
    const reduced = await records.allTextContents();
    const announcement = await lab.getByRole("status").innerText();
    await expect(lab.locator(".lab-signal")).toHaveCount(0);
    expect(await lab.evaluate((element) => [element, ...element.querySelectorAll("*")].every((node) => {
      const style = getComputedStyle(node);
      return style.animationName === "none" && style.transitionDuration === "0s";
    }))).toBe(true);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(lab).toHaveAttribute("data-motion", "full");
    await lab.getByRole("button", { name: "Reset lab", exact: true }).click();
    await lab.getByRole("button", { name: lesson.edit, exact: true }).click();
    await expect(lab.getByText("Frame 1 of 1", { exact: true })).toBeVisible();
    expect(await records.allTextContents()).toEqual(reduced);
    await expect(lab.getByRole("status")).toHaveText(announcement);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(lab).toHaveAttribute("data-motion", "reduced");
  });
}

for (const lesson of labs.filter(({ route }) => route !== "dots-and-causal-context")) {
  test(`${lesson.route}: keyboard controls retain focus or move to the owning heading`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/atlas/${lesson.route}/`);
    const lab = page.getByTestId("causal-lab");
    const button = (name: string) => lab.getByRole("button", { name, exact: true });
    const activate = async (target: Locator, key = "Enter") => {
      await tabTo(page, target);
      await expect(target).toHaveCSS("outline-style", "solid");
      await expect(target).toHaveCSS("outline-width", "3px");
      await page.keyboard.press(key);
    };
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    await activate(button(lesson.edit));
    await expect(button(lesson.edit)).toBeFocused();
    await expect(lab.getByRole("status")).not.toBeEmpty();
    await expect(lab.getByRole("status")).toHaveAttribute("aria-live", "polite");
    if (lesson.queue !== lesson.edit) {
      await activate(button(lesson.queue), "Space");
      await expect(button(lesson.queue)).toBeFocused();
    }
    if (lesson.route === "partial-order" || lesson.route === "vector-clocks") {
      await activate(button("Local event at B"));
      const compare = lab.getByRole("button", {
        name: lesson.route === "vector-clocks" ? /^Compare \[/ : /^Compare /,
      }).first();
      await activate(compare);
      await expect(compare).toBeFocused();
      await expect(lab.getByRole("status")).toContainText(/before|after|equal|concurrent/);
    }
    const messageId = await lab.locator(".lab-message").first().getAttribute("data-message");
    const inspect = button(`Inspect ${messageId}`);
    await activate(inspect);
    await expect(inspect).toBeFocused();
    await expect(inspect).toHaveAttribute("aria-pressed", "true");
    await expect(lab.locator('details[data-inspector="message"]')).toHaveAttribute("open", "");
    await activate(button("Duplicate m1 from A to B"), "Space");
    await expect(button("Duplicate m1 from A to B")).toBeFocused();
    await expect(lab.locator('details[data-inspector="message"]')).toHaveAttribute("open", "");
    await activate(button("Deliver m1 from A to B"));
    await expect(lab.getByRole("heading", { name: "Queued messages", exact: true })).toBeFocused();
    await activate(button("Back"));
    await expect(button("Back")).toBeFocused();
    await expect(button(lesson.edit)).toBeDisabled();
    await activate(button("Forward"));
    await expect(lab.getByRole("heading", { name: "Trace navigation", exact: true })).toBeFocused();
    const history = lab.getByRole("navigation", { name: "Trace history", exact: true });
    await activate(history.getByRole("button").last());
    await expect(history.getByRole("button").last()).toBeFocused();
    const disclosure = lab.locator('details[data-inspector="replica-A"]');
    await activate(disclosure.locator("summary"), "Space");
    await expect(disclosure).toHaveAttribute("open", "");
    await expect(disclosure.locator("summary")).toBeFocused();
    await activate(button("Reset lab"));
    await expect(button("Reset lab")).toBeFocused();
    await expect(lab.getByText("Frame 0 of 0", { exact: true })).toBeVisible();
    await expect(lab.getByRole("alert")).toBeHidden();
  });
}

test("replicas reflow without overflow and message paths do not depend on color", async ({ page }) => {
  await page.goto("/atlas/dots-and-causal-context/");
  const lab = page.getByTestId("causal-lab");
  await lab.getByRole("button", { name: "Add camera at A", exact: true }).click();
  const path = lab.locator(".lab-message");
  await expect(path).toHaveCSS("border-top-style", "solid");
  await lab.getByRole("button", { name: "Partition A and B", exact: true }).click();
  await expect(path).toHaveCSS("border-top-style", "dashed");
  await expect(path).toContainText("Blocked by active partition");
  for (const width of [320, 767, 769, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    const a = await lab.getByRole("region", { name: replicaLabel("A"), exact: true }).boundingBox();
    const b = await lab.getByRole("region", { name: replicaLabel("B"), exact: true }).boundingBox();
    if (!a || !b) throw new Error("Replica views are missing");
    if (width >= 672) expect(a.y).toBe(b.y);
    else expect(b.y).toBeGreaterThan(a.y);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
