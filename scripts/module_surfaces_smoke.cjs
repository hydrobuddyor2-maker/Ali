const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright");

const modules = [
  ["map", "map", "#mobileAtlas"],
  ["soil", "soil", "#soilTestDialog"],
  ["water-lab", "water-lab", "#waterLab"],
  ["tissue", "tissue", "#plantTissueDialog"],
  ["climate", "climate", "#climateV4"],
  ["solver", "nutrition", "#nutritionOverview"],
  ["stocks", "stocks", "#stockSolutionPanel"],
  ["settings", "settings", "#mobileSettings"],
];
const viewportCases = [
  ["fa", 320, 24, 18],
  ["en", 390, 59, 34],
  ["de", 430, 0, 0],
  ["es", 320, 0, 0],
  ["nl", 390, 24, 18],
  ["zh", 430, 59, 34],
];

async function shellGeometry(page) {
  return page.evaluate(() => {
    const rect = element => {
      const { x, y, width, height, bottom } = element.getBoundingClientRect();
      return { x, y, width, height, bottom };
    };
    const header = document.querySelector("#mobileSharedHeader");
    const shell = document.querySelector(".app-shell");
    const nav = document.querySelector("#mobileAppNavigation");
    const surfaces = [document.documentElement, document.body, header, shell, nav];
    const colors = surfaces.map(node => globalThis.getComputedStyle(node).backgroundColor);
    return {
      header: rect(header),
      main: rect(shell),
      footer: rect(nav),
      viewport: globalThis.innerHeight,
      overflow: Math.max(document.body.scrollWidth - document.body.clientWidth, shell.scrollWidth - shell.clientWidth),
      colors,
    };
  });
}

async function assertSharedSurface(page, top, bottom, geometry) {
  const view = await shellGeometry(page);
  assert.ok(Math.abs(view.header.y - top) <= 1, JSON.stringify(view));
  assert.ok(Math.abs(view.viewport - view.footer.bottom - bottom) <= 1, JSON.stringify(view));
  assert.ok(Math.abs(view.header.bottom - view.main.y) <= 1, JSON.stringify(view));
  assert.ok(Math.abs(view.main.bottom - view.footer.y) <= 1, JSON.stringify(view));
  if (view.overflow > 1) {
    const overflow = await page.locator(".app-shell").evaluate(shell => {
      const edge = shell.getBoundingClientRect();
      return [...shell.querySelectorAll("*")].filter(element => {
        if (!element.getClientRects().length || element.closest(".table-scroll, .summary-scroll, dialog")) return false;
        const bounds = element.getBoundingClientRect();
        return bounds.right > edge.right + 1 || bounds.left < edge.left - 1;
      }).map(node => {
        const rect = node.getBoundingClientRect();
        return [node.id || node.classList[0] || node.tagName, node.closest("[id]")?.id, Math.round(rect.left), Math.round(rect.right)];
      }).sort((a, b) => b[3] - a[3] || a[2] - b[2]).slice(0, 20);
    });
    assert.fail(JSON.stringify({ workspace: await page.locator(".app-shell").getAttribute("data-workspace"), view, overflow }));
  }
  assert.equal(new Set(view.colors).size, 1, "The header, footer and safe areas must have the same background");
  if (geometry) assert.deepEqual(view, geometry);
  return view;
}

async function visibleTitleMatchesLocale(card) {
  const checked = await card.evaluate(async element => {
    const { t } = await import("/i18n/runtime.js");
    const bindings = [...element.querySelectorAll(".mobile-module-label [data-i18n]")];
    return bindings.map(node => ({ text: node.textContent.trim(), expected: t(node.dataset.i18n) }));
  });
  assert.equal(checked.length, 2);
  for (const { text, expected } of checked) {
    assert.ok(text);
    assert.equal(text, expected);
  }
}

async function assertLocalizedModuleSurfaces(page, locale, width, top, bottom) {
  await page.setViewportSize({ width, height: 844 });
  await page.evaluate(async ({ locale, top, bottom }) => {
    const { setLocale } = await import("/i18n/runtime.js");
    setLocale(locale, { persist: false });
    document.documentElement.style.setProperty("--safe-area-inset-top", `${top}px`);
    document.documentElement.style.setProperty("--safe-area-inset-bottom", `${bottom}px`);
    await document.fonts.ready;
  }, { locale, top, bottom });
  const shell = page.locator(".app-shell");
  const nav = page.locator("#mobileAppNavigation");
  assert.deepEqual(await nav.locator("button").evaluateAll(controls => controls.map(button => button.dataset.dashboardRoute)),
    ["home", "modules", "map", "reports", "profile"]);
  const modulesLink = nav.locator('[data-dashboard-route="modules"]');
  await modulesLink.click();
  const baseline = await assertSharedSurface(page, top, bottom);
  for (const [route, workspace, selector] of modules) {
    const card = page.locator(`#mobileModules .dash-module-card[data-dashboard-route="${route}"]`);
    await visibleTitleMatchesLocale(card);
    await card.click();
    await page.locator(selector).waitFor();
    assert.equal(await shell.getAttribute("data-workspace"), workspace);
    await assertSharedSurface(page, top, bottom, baseline);
    assert.equal(await page.locator(".app-rail").isVisible(), false, workspace);
    assert.equal(await page.locator("#solverMode").isVisible(), false);
    await shell.evaluate(node => node.scrollTo({ top: node.scrollHeight, behavior: "instant" }));
    assert.equal(await shell.getAttribute("data-workspace"), workspace, "Scrolling changed the workspace");
    for (const [, other, inactive] of modules) {
      if (workspace !== other) assert.equal(await page.locator(inactive).isVisible(), false, `${inactive} in ${workspace}`);
    }
    await modulesLink.click();
    await page.locator("#mobileModules").waitFor();
  }
}

(async () => {
  const fallback = ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(file => fs.existsSync(file));
  const browser = await chromium.launch({ headless: true, executablePath: process.env.HORTICALC_BROWSER_PATH || fallback });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(process.env.HORTICALC_TEST_URL);
    await page.locator('#apiStatus[data-state="ready"]').waitFor({ state: "attached" });
    for (const args of viewportCases) await assertLocalizedModuleSurfaces(page, ...args);
    assert.deepEqual(errors, []);
    console.log("MOBILE_MODULE_SURFACES_PASS 48 routes across six locales");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
