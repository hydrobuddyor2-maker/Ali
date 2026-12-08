const assert = require("node:assert/strict");
const fs = require("node:fs");
const { chromium } = require("playwright");
const { verifyTissue } = require("./science_workspace_smoke.cjs");
const candidates = process.platform === "win32"
  ? ["C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe", "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"]
  : ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
const executablePath = process.env.HORTICALC_BROWSER_PATH || candidates.find(candidate => fs.existsSync(candidate));
const baseUrl = process.env.HORTICALC_TEST_URL || "http://127.0.0.1:8765";

async function openFromHome(page, width) {
  if (width > 760) {
    await page.locator('#homeDashboard .home-v7-rail [data-dashboard-route="tissue"]').click();
  } else {
    await page.locator('#mobileAppNavigation [data-dashboard-route="modules"]').click();
    await page.locator('#mobileModules [data-dashboard-route="tissue"]').click();
  }
  await page.locator("#plantTissueDialog").waitFor();
  await page.locator("#tissueCalculate:not([disabled])").waitFor();
}

(async () => {
  const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const errors = [];
    page.on("pageerror", error => errors.push(String(error)));
    page.on("console", message => { if (message.type() === "error") errors.push(message.text() + " @ " + message.location().url); });
    page.on("response", response => { if (response.status() === 404) errors.push("HTTP 404: " + response.url()); });
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.locator('#apiStatus[data-state="ready"]').waitFor({ state: "attached" });
    await page.locator('#homeDashboard .home-v7-rail [data-dashboard-route="solver"]').click();
    await verifyTissue(page);
    await page.locator("#tissueHomeRoute").click();
    await page.setViewportSize({ width: 390, height: 844 });
    await openFromHome(page, 390);
    await page.locator("#tissueHistoryNav").click();
    assert.equal(await page.locator("#tissueHistorySearch").isVisible(), true);
    await page.locator("#tissueAnalysisOpen").click();
    assert.equal(await page.locator("#tissueDiagnosisReference").evaluate(el => el === document.activeElement), true);
    await page.locator("#tissueCompareHistory").click();
    assert.equal(await page.locator("#tissueSavedDiagnosis").evaluate(el => el === document.activeElement), true);
    await page.locator("#tissueNewSample").click();
    await page.locator("#tissueDiagnosisReference").selectOption("pepper_veg");
    await page.locator("#tissueReferenceOpen").click();
    assert.equal(await page.locator("#tissueReferenceBands").getAttribute("open"), "");
    assert.match(await page.locator('#tissueReferenceTable tr[data-element="N"]').innerText(), /3\.5–5/);
    await page.locator("#tissueLabSampleId").fill("LAB-ACCEPT-01");
    await page.locator("#tissueDiagnosisName").fill("Mobile sample");
    assert.match(await page.locator("#tissueSampleDetails").innerText(), /LAB-ACCEPT-01/);
    await page.locator("#tissueAddResult").click();
    assert.equal(await page.locator('[data-tissue-element="N"]').evaluate(el => el === document.activeElement), true);
    await page.locator("#tissueSampleMatch").check();
    for (const [key, value] of [["N", "2"], ["P", "0.3"], ["K", "4"]]) await page.locator('[data-tissue-element="' + key + '"]').fill(value);
    await page.locator("#tissueCalculate").click();
    await page.locator("#tissueViewReport:not([disabled])").waitFor();
    await page.locator("#tissueViewReport").click();
    assert.match(await page.locator("#tissueDiagnosisReport").innerText(), /LAB-ACCEPT-01/);
    await page.locator("#tissueDiagnosisSave").click();
    await page.locator("#tissueHistorySearch").fill("LAB-ACCEPT-01");
    assert.equal(await page.locator("#tissueHistoryTable tbody tr").count(), 1);
    await page.locator("#tissueEditSample").click();
    await page.locator("#tissueViewReport:not([disabled])").waitFor();
    assert.equal(await page.locator("#tissueLabSampleId").inputValue(), "LAB-ACCEPT-01");
    await page.locator("#tissueDeficiencyOpen").click();
    assert.match(await page.locator("#tissueDiagnosticSummary").innerText(), /N.*2/);
    assert.equal(await page.locator("#tissueDiagnosticSummary > div").count(), 2);
    assert.equal(await page.locator('[data-tissue-chart="radar"] svg polygon[data-series="sample"]').count(), 1);
    assert.equal(await page.locator('[data-tissue-chart="bars"] rect[data-element]').count(), 3);
    await page.locator("#tissueNutritionEnabled").check();
    await page.locator("#tissueNutritionRoute").click();
    await page.locator("#solverTissueContext").waitFor();
    assert.match(await page.locator("#solverTissueContextRows").innerText(), /pepper_veg/);
    await page.locator('#mobileAppNavigation [data-dashboard-route="modules"]').click();
    await page.locator('#mobileModules [data-dashboard-route="tissue"]').click();
    await page.locator("#tissueNutritionEnabled").uncheck();
    await page.locator("#tissueReset").click();
    assert.equal(await page.locator("#tissueViewReport").isDisabled(), true);
    assert.equal(await page.locator("#tissueDeficiencyOpen").isDisabled(), true);
    assert.equal(await page.locator("#tissueDiagnosticSummary > div").count(), 0);
    assert.equal(await page.locator('[data-tissue-chart]').count(), 0);
    assert.deepEqual(errors, []);
    await page.close();
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
