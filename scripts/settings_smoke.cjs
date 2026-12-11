const assert = require("node:assert/strict");

async function assertSettingsOverview(page) {
  const settingsOverview = page.locator("#settingsOverview");
  await settingsOverview.waitFor();
  assert.equal(await settingsOverview.locator('[role="tab"]').count(), 5);
  for (const [tab, control] of [["Devices", "equipment"], ["Connectivity", "network"], ["System", "history"], ["About", "version"], ["General", "units"]]) {
    await settingsOverview.locator('[data-tab="' + tab + '"]').click();
    assert.equal(await settingsOverview.locator('[data-tab="' + tab + '"]').getAttribute("aria-selected"), "true");
    await settingsOverview.locator('[data-open="' + control + '"]').first().waitFor();
  }
  await settingsOverview.locator('[data-tab="Connectivity"]').click();
  const network = settingsOverview.locator("#st-network");
  assert.match(await network.innerText(), /network connection/);
  const context = page.context();
  try {
    await context.setOffline(true);
    await network.filter({ hasText: /offline/ }).waitFor();
    await settingsOverview.locator('[data-open="network"]').click();
    await page.locator("#settingsActionDialog[open] .settings-action-body").filter({ hasText: /offline/ }).waitFor();
    await context.setOffline(false);
    await page.locator("#settingsActionDialog[open] .settings-action-body").filter({ hasText: /network connection/ }).waitFor();
    const provider = "https://titiler.terrascope.be/wms?SERVICE=WMS&REQUEST=GetCapabilities";
    const modal = page.locator("#settingsActionDialog");
    await page.route(provider, route => route.fulfill({ contentType: "text/xml", body: "<WMS_Capabilities/>" }));
    try {
      await modal.getByRole("button", { name: "Check satellite service" }).click();
      await modal.getByRole("status").filter({ hasText: "Satellite service responded." }).waitFor();
    } finally {
      await page.unroute(provider);
    }
    await page.locator("#settingsActionDialog > button").click();
  } finally {
    await context.setOffline(false);
  }
  await settingsOverview.locator('[data-tab="General"]').click();
  await settingsOverview.locator('[data-open="backup"]').click();
  await page.locator("#settingsActionDialog[open]").waitFor();
  assert.match(await page.locator("#settingsActionDialog").innerText(), /preferences only/);
  await page.locator("#settingsActionDialog > button").click();
  await settingsOverview.locator('[data-open="diagnostics"]').click();
  await page.locator("#settingsActionDialog[open]").waitFor();
  await page.locator("#settingsActionDialog .settings-action-body").filter({ hasText: /API: ok/ }).waitFor();
  await page.locator("#settingsActionDialog > button").click();
  await settingsOverview.locator('[data-open="language"]').click();
  assert.equal(await page.locator("#mobileSettings #languageSelect").evaluate(node => node === document.activeElement), true);
}

module.exports = { assertSettingsOverview };
