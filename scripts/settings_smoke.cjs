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
