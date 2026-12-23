const isGmail = location.hostname === "mail.google.com";
let lastKey = "", box = null, timer;
const dibuka = new Set();

const linksIn = el => [...el.querySelectorAll("a[href]")].slice(0, 40)
  .map(a => ({ text: a.innerText.trim().slice(0, 100), href: a.href }));

// Adapter: tambahkan Outlook/Yahoo di sini nanti
function readGmail() {
  const body = [...document.querySelectorAll("div.a3s")].filter(e => e.offsetParent).pop();
  const from = body?.closest(".adn")?.querySelector("span.gD");
  if (!body || !from) return null;
  return { mode: "email", url: location.href,
    sender_name: from.getAttribute("name") || "", sender_email: from.getAttribute("email") || "",
    subject: document.querySelector("h2.hP")?.innerText || "",
    body: body.innerText, links: linksIn(body) };
}

// Mode umum: nilai isian form tidak pernah dibaca
function readPage() {
  return { mode: "web", url: location.href, subject: document.title,
    body: document.body.innerText.slice(0, 6000), links: linksIn(document.body),
    has_password: !!document.querySelector("input[type=password]") };
}

function clear() { box?.remove(); box = null; }

function show(text, block) {
  clear();
  box = document.createElement("div");
  box.style.cssText = "position:fixed;left:0;right:0;top:0;z-index:2147483647;padding:24px;" +
    "font:16px sans-serif;white-space:pre-wrap;overflow:auto;color:#fff;" +
    (block ? "bottom:0;background:#8b0000" : "background:#8a5a00");
  box.textContent = text;
  const btn = document.createElement("button");
  btn.textContent = block ? "Saya paham risikonya, lanjutkan" : "Tutup";
  btn.style.cssText = "display:block;margin-top:16px;padding:8px 16px;cursor:pointer";
  btn.onclick = () => { if (block) dibuka.add(lastKey); clear(); };
  box.append(btn);
  document.documentElement.append(box);
}

async function scan(manual) {
  const data = isGmail ? readGmail() : readPage();
  if (!data) { lastKey = ""; clear(); return; }
  const key = data.mode + data.url + (isGmail ? data.sender_email + data.subject : "");
  if (!manual && key === lastKey) return;
  if (!manual && dibuka.has(key)) { lastKey = key; return; }
  lastKey = key;
  show("Sedang memeriksa...", false);
  const res = await chrome.runtime.sendMessage(data);
  if (key !== lastKey) return;
  if (!res) return show("Backend tidak terhubung. Halaman BELUM diperiksa.", false);
  if (res.verdict === "safe" && !manual) return clear();
  const pct = v => v == null ? "-" : Math.round(v * 100) + "%";
  const title = { block: "DIBLOKIR: terindikasi phishing", warn: "Waspada", safe: "Tidak terdeteksi phishing" };
  show(`${title[res.verdict]}\nSkor akhir ${pct(res.score)} | Naive Bayes ${pct(res.nb)} | LLM ${pct(res.llm)}\n\n- ` +
    res.reasons.join("\n- "), res.verdict === "block");
}

chrome.runtime.onMessage.addListener(m => { if (m === "scan") scan(true); });

if (isGmail) {
  new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(() => scan(false), 800); })
    .observe(document.body, { childList: true, subtree: true });
} else if (document.querySelector("input[type=password]")) {
  scan(false); // otomatis hanya jika ada form password; selain itu klik ikon ekstensi
}
