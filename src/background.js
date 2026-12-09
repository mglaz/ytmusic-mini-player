// SPIKE 2 (SPEC.md "Ways to open it"): can the toolbar button open the
// Document PiP window? The API needs a click *inside the page*, so this asks
// the YouTube Music tab's content script to try, and that tab falls back to
// highlighting its in-page button if Firefox refuses.
// No extra permissions: finding music.youtube.com tabs by URL is covered by
// the host permission, and focusing a tab or window needs none.

const YTM_URL = "https://music.youtube.com/*";

browser.action.onClicked.addListener(async (clickedTab) => {
  const tabs = await browser.tabs.query({ url: YTM_URL });
  if (tabs.length === 0) {
    await browser.tabs.create({ url: "https://music.youtube.com/" });
    return;
  }
  // Prefer the tab the user is looking at, then one in the same window.
  const target =
    tabs.find((t) => t.id === clickedTab.id) ??
    tabs.find((t) => t.windowId === clickedTab.windowId) ??
    tabs[0];
  const tabWasActive = target.id === clickedTab.id;
  if (!tabWasActive) {
    await browser.windows.update(target.windowId, { focused: true });
    await browser.tabs.update(target.id, { active: true });
  }
  try {
    const result = await browser.tabs.sendMessage(target.id, { type: "toolbar-open", tabWasActive });
    console.log("[ytmp-spike] toolbar open result:", result);
  } catch (err) {
    // Content script not there (e.g. tab opened before the extension loaded).
    console.log("[ytmp-spike] no content script in tab; reloading it:", err?.message);
    await browser.tabs.reload(target.id);
  }
});
