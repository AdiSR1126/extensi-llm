chrome.runtime.onMessage.addListener((msg, sender, reply) => {
  fetch("http://127.0.0.1:8000/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(msg)
  }).then(r => r.ok ? r.json() : null).then(reply).catch(() => reply(null));
  return true;
});
chrome.action.onClicked.addListener(tab =>
  chrome.tabs.sendMessage(tab.id, "scan").catch(() => {}));
