const assert = require("node:assert/strict");

async function assertApprovedHomeActions(page) {
  const quick = page.locator("#homeDashboard .dash-quick-button:visible");
  assert.deepEqual(await quick.evaluateAll(items => items.map(button => button.dataset.dashboardRoute)),
    ["calculator", "water-lab", "soil", "tissue", "field-log", "climate"]);
  for (const button of await quick.all()) assert.equal(await button.isEnabled(), true);
  await quick.filter({ hasText: "Log Water" }).click();
  await page.locator("#dashboardFieldLog[open] #dashboardIrrigationForm").waitFor();
  await page.locator('#dashboardFieldLog form[method="dialog"] button').click();
  await page.locator("#dashboardFieldLog").waitFor({ state: "hidden" });
  await page.waitForFunction(() => !globalThis.history.state?.agrinestWorkspace?.dialog);
  await quick.filter({ hasText: "Add Reading" }).click();
  await page.locator("#climateDialog[open]").waitFor();
  await page.locator('#climateDialog form[method="dialog"] button').click();
  await page.locator("#climateDialog").waitFor({ state: "hidden" });
  await page.waitForFunction(() => !globalThis.history.state?.agrinestWorkspace?.dialog);
  await page.locator('#mobileAppNavigation [data-dashboard-route="modules"]').click();
  await page.locator("#mobileModules .mobile-module-quick [data-dashboard-route='compare']").click();
}

module.exports = { assertApprovedHomeActions };
