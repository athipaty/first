// สคริปต์ร่วมของเว็บดิเรกแอร์ (หน้าไทย / และหน้าอังกฤษ /en/)
// ข้อความที่สคริปต์สร้างเองเลือกตามภาษาของหน้า (<html lang="th"> หรือ "en")
const LANG = document.documentElement.lang === "en" ? "en" : "th";
const T = {
  th: {
    workAlt: "ผลงานดิเรกแอร์",
    manage: "จัดการรูปผลงาน",
    loginFail: "เข้าสู่ระบบไม่สำเร็จ",
    wrongPw: "รหัสผ่านไม่ถูกต้อง",
    tooMany: "ใส่รหัสผิดหลายครั้งเกินไป กรุณารอ 15 นาที",
    netErr: "เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ กรุณาลองใหม่",
    mobile: "มือถือ",
    cats: { all: "ทั้งหมด", aircon: "แอร์รถยนต์", carryboy: "หลังคา Carryboy", tint: "ฟิล์ม", audio: "เครื่องเสียง", other: "อื่น ๆ" },
    before: "ก่อนทำ", after: "หลังทำ", beforeAfter: "ก่อน / หลัง",
    heroAlt: "ผลงานของร้านดิเรกแอร์",
    closeAnnounce: "ปิดประกาศ",
    editText: "✏️ แก้ไขข้อความ",
    yearOffset: 543, // พ.ศ.
  },
  en: {
    workAlt: "Direk Air work",
    manage: "Manage photos",
    loginFail: "Login failed",
    wrongPw: "Wrong password",
    tooMany: "Too many wrong attempts. Please wait 15 minutes.",
    netErr: "Can't reach the server. Please try again.",
    mobile: "mobile",
    cats: { all: "All", aircon: "Car air-con", carryboy: "Carryboy", tint: "Tint", audio: "Audio", other: "Other" },
    before: "Before", after: "After", beforeAfter: "Before / after",
    heroAlt: "Work by Direk Air",
    closeAnnounce: "Close announcement",
    editText: "✏️ Edit text",
    yearOffset: 0,
  },
}[LANG];

// ===== ตั้งค่าข้อมูลร้าน: แก้ตรงนี้ที่เดียว =====
const SHOP = {
  lineUrl: "https://line.me/ti/p/AmpMNXVQ-_", // ลิงก์เพิ่มเพื่อน LINE ของร้าน (จาก QR Code)
  phone: "038-285-061",    // เบอร์ร้าน (Yellow Pages / Autoinfo) ใช้กับปุ่ม "โทร" ทั้งหมด
};

const lineUrl = SHOP.lineUrl;
const telHref = n => "tel:" + n.replace(/[^0-9+]/g, "");

document.querySelectorAll(".js-line").forEach(a => { a.href = lineUrl; a.target = "_blank"; a.rel = "noopener"; });
document.querySelectorAll(".js-tel").forEach(a => { a.href = telHref(SHOP.phone); });
document.getElementById("year").textContent = new Date().getFullYear() + T.yearOffset;

// เมนูมือถือ
const nav = document.getElementById("nav");
document.getElementById("menuBtn").addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

// แกลเลอรีผลงาน: โหลดรูปจากเซิร์ฟเวอร์ (จัดการรูปที่ /admin)
// กรองตามประเภทงานได้ · แต่ละงานมีได้หลายรูป ดูทีละรูปในหน้าต่างรูปใหญ่ และสลับดูรูปก่อนทำ/หลังทำ
const GALLERY_INITIAL = 6;
const CAT_ORDER = ["aircon", "carryboy", "tint", "audio", "other"];
fetch(window.DIREKAIR_API + "/gallery").then(r => r.ok ? r.json() : []).then(photos => {
  if (!Array.isArray(photos) || !photos.length) return;
  const grid = document.getElementById("galleryGrid");
  const box = document.getElementById("lightbox");
  const boxImg = box.querySelector("img"), boxCap = box.querySelector("p");
  const ba = document.getElementById("lightboxBA");
  const more = document.getElementById("galleryMore");
  let filter = "all", expanded = false;

  // รูปของงาน: รูปหลังทำก่อน (รูปปก) แล้วสลับไปดูรูปก่อนทำได้ · งานเก่ามีแค่ url (+ beforeUrl)
  const picsOf = p => p.images && p.images.length ? p.images
    : [{ url: p.url, kind: "after" }, ...(p.beforeUrl ? [{ url: p.beforeUrl, kind: "before" }] : [])];
  const prev = document.getElementById("lightboxPrev"), next = document.getElementById("lightboxNext");
  const counter = document.getElementById("lightboxCount");
  let set = [], idx = 0;
  function show() {
    boxImg.src = set[idx].url;
    counter.textContent = set.length > 1 ? `${idx + 1} / ${set.length}` : "";
    prev.hidden = next.hidden = set.length < 2;
  }
  const step = d => { if (set.length > 1) { idx = (idx + d + set.length) % set.length; show(); } };
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  box.addEventListener("keydown", e => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
  let touchX = null;
  boxImg.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
  boxImg.addEventListener("touchend", e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX; touchX = null;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
  });
  function openPhoto(p, alt) {
    const pics = picsOf(p);
    const sets = { after: pics.filter(x => x.kind !== "before"), before: pics.filter(x => x.kind === "before") };
    const pick = which => {
      set = sets[which]; idx = 0; show();
      ba.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.ba === which)));
    };
    boxImg.alt = alt;
    boxCap.textContent = p.caption || "";
    ba.hidden = !sets.before.length;
    ba.querySelectorAll("button").forEach(b => {
      const n = sets[b.dataset.ba].length;
      b.textContent = (b.dataset.ba === "before" ? T.before : T.after) + (n > 1 ? ` (${n})` : "");
      b.onclick = () => pick(b.dataset.ba);
    });
    pick("after");
    box.showModal();
  }
  function render() {
    const list = photos.filter(p => filter === "all" || (p.category || "other") === filter);
    grid.replaceChildren(...list.map((p, i) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = "g-item";
      item.hidden = !expanded && i >= GALLERY_INITIAL;
      const img = document.createElement("img");
      img.src = p.url; img.alt = p.caption || T.workAlt; img.loading = "lazy";
      item.append(img);
      const pics = picsOf(p);
      if (pics.some(x => x.kind === "before")) {
        const tag = document.createElement("span");
        tag.className = "ba-tag"; tag.textContent = T.beforeAfter;
        item.append(tag);
      }
      if (pics.length > 1) {
        const n = document.createElement("span");
        n.className = "pic-count"; n.textContent = "📷 " + pics.length;
        item.append(n);
      }
      if (p.caption) {
        const cap = document.createElement("div");
        cap.className = "cap"; cap.textContent = p.caption;
        item.append(cap);
      }
      item.addEventListener("click", () => openPhoto(p, img.alt));
      return item;
    }));
    more.hidden = expanded || list.length <= GALLERY_INITIAL;
  }
  // ปุ่มกรอง: แสดงเฉพาะเมื่อมีรูปมากกว่า 1 ประเภท
  const used = CAT_ORDER.filter(c => photos.some(p => (p.category || "other") === c));
  const bar = document.getElementById("galleryFilters");
  if (used.length > 1) {
    bar.replaceChildren(...["all", ...used].map(c => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = T.cats[c];
      b.setAttribute("aria-pressed", String(c === filter));
      b.addEventListener("click", () => {
        filter = c; expanded = false;
        bar.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
        render();
      });
      return b;
    }));
    bar.hidden = false;
  }
  box.addEventListener("click", e => { if (e.target === box) box.close(); });
  more.querySelector("button").addEventListener("click", () => { expanded = true; render(); });
  render();
  document.getElementById("gallery").hidden = false;
  document.getElementById("galleryNav").hidden = false;
}).catch(() => {});

// ปุ่ม "เข้าสู่ระบบ" ในเมนู: เปิดการ์ดล็อกอิน แล้วไปหน้าจัดการรูป (/admin.html)
// ใช้ token key เดียวกับ admin.html จึงไม่ต้องล็อกอินซ้ำ
const TOKEN_KEY = "direkair_admin_token";
const loginNav = document.getElementById("loginNav");
const loginDialog = document.getElementById("loginDialog");
const loginError = document.getElementById("loginError");
let hasToken = false;
try { hasToken = !!localStorage.getItem(TOKEN_KEY); } catch {}
if (hasToken) loginNav.querySelector("span").textContent = T.manage;
loginNav.addEventListener("click", e => {
  if (hasToken || typeof loginDialog.showModal !== "function") return; // ไปหน้าแอดมินตามลิงก์ปกติ
  e.preventDefault();
  loginError.textContent = "";
  loginDialog.showModal();
  document.getElementById("loginPassword").focus();
});
document.getElementById("loginCancel").addEventListener("click", () => loginDialog.close());
loginDialog.addEventListener("click", e => { if (e.target === loginDialog) loginDialog.close(); });
document.getElementById("loginCardForm").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = document.getElementById("loginSubmit");
  btn.disabled = true; loginError.textContent = "";
  try {
    const res = await fetch(window.DIREKAIR_API + "/login", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: document.getElementById("loginPassword").value }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.token) throw new Error(res.status === 401 ? T.wrongPw : res.status === 429 ? T.tooMany : (data.error || T.loginFail));
    try { localStorage.setItem(TOKEN_KEY, data.token); } catch {}
    location.href = "/admin.html";
  } catch (err) {
    loginError.textContent = err.message === "Failed to fetch" ? T.netErr : err.message;
    btn.disabled = false;
  }
});

// คำที่พิมพ์ผิดในข้อความที่บันทึกไว้จากหน้าแอดมิน: แก้ตอนแสดงผล (ไม่เปลี่ยนใจความ) เปิดแก้ไขแล้วบันทึกจุดนั้น จะได้คำที่ถูกเก็บถาวร
const TYPOS = [
  ["Manifoldguage", "Manifold Gauge"], ["หนรือ", "หรือ"], ["ประเมิณ", "ประเมิน"], ["เทศการ์ณ", "เทศกาล"], ["ประสบการ์ณ", "ประสบการณ์"],
  ["CARRRYBOY", "CARRYBOY"], ["ลูกต้า", "ลูกค้า"], ["ฃูกค้า", "ลูกค้า"], ["สะวดก", "สะดวก"], ["ให้บิการ", "ให้บริการ"], ["หรือแถ้า", "หรือถ้า"],
  ["ไลน๋", "ไลน์"], ["ใชัอะไหล่", "ใช้อะไหล่"], ["ให้\u0E49\u0E49คำแนะนำไ\u0E49ด\u0E49", "ให้คำแนะนำได้"], ["ปี๊มน้ำมัน", "ปั๊มน้ำมัน"],
  ["083-062951", "083-0624951"], // เบอร์แอดไลน์พิมพ์ตกเลข 4
];
const fixTypos = t => TYPOS.reduce((out, [bad, good]) => out.replaceAll(bad, good), String(t || ""));

// ===== ข้อมูลร้านที่แก้ได้จากหน้าแอดมิน (เบอร์ เวลาทำการ ประกาศ) =====
// ถ้ายังไม่ได้ตั้งค่า หน้าเว็บใช้ข้อความเดิมใน HTML
const thaiToday = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10);
function applyShopInfo(d) {
  if (!d) return;
  if (Array.isArray(d.phones) && d.phones.length) {
    SHOP.phone = d.phones[0].number;
    document.querySelectorAll(".js-tel").forEach(a => { a.href = telHref(SHOP.phone); });
    document.querySelectorAll('[data-shop="phone"]').forEach(el => { el.textContent = SHOP.phone; });
    const shops = d.phones.filter(p => p.type !== "mobile"), mobiles = d.phones.filter(p => p.type === "mobile");
    const link = p => { const a = document.createElement("a"); a.href = telHref(p.number); a.textContent = p.number; return a; };
    document.querySelectorAll('[data-shop="phones"]').forEach(box => {
      const parts = [];
      shops.forEach((p, i) => { if (i) parts.push(", "); parts.push(link(p)); });
      mobiles.forEach((p, i) => {
        if (parts.length || i) parts.push(document.createElement("br"));
        const lab = document.createElement("span"); lab.textContent = " (" + T.mobile + ")";
        parts.push(link(p), lab);
      });
      box.replaceChildren(...parts);
    });
  }
  if (d.hours && d.hours.th) {
    const h = LANG === "en" ? (d.hours.en || d.hours.th) : d.hours.th;
    document.querySelectorAll('[data-shop="hours"]').forEach(el => { el.textContent = h; });
  }
  // รูปหลักด้านบนของหน้า (เลือกจากรูปผลงานในหน้าแอดมิน) แทนภาพวาดรถ
  const hero = document.querySelector(".hero-visual");
  if (hero && d.heroPhoto && d.heroPhoto.url) {
    let img = hero.querySelector("img.hero-photo");
    if (!img) {
      img = document.createElement("img");
      img.className = "hero-photo"; img.alt = T.heroAlt; img.decoding = "async";
      hero.prepend(img);
    }
    img.src = d.heroPhoto.url;
    hero.classList.add("has-photo");
  }
  const bar = document.getElementById("announce");
  const a = d.announcement;
  if (bar && a && a.enabled) {
    const text = fixTypos(LANG === "en" ? (a.en || a.th) : a.th);
    const key = text + "|" + a.until;
    let closed = null;
    try { closed = localStorage.getItem("direkair_announce_closed"); } catch {}
    if (text && (!a.until || thaiToday() <= a.until) && closed !== key) {
      document.getElementById("announceText").textContent = text;
      const btn = document.getElementById("announceClose");
      btn.setAttribute("aria-label", T.closeAnnounce);
      btn.onclick = () => { bar.hidden = true; try { localStorage.setItem("direkair_announce_closed", key); } catch {} };
      bar.hidden = false;
    }
  }
}
if (window.DirekairSettings) applyShopInfo(window.DirekairSettings);
document.addEventListener("direkair:settings", e => applyShopInfo(e.detail));

// ===== ข้อความที่แอดมินแก้เองบนหน้าเว็บ (ทุกจุดที่มี data-edit) =====
// เก็บข้อความเดิมจาก HTML ไว้คืนค่าได้ · จำข้อความล่าสุดไว้ในเบราว์เซอร์ เพื่อไม่ให้ข้อความเก่าโผล่ก่อนตอนเปิดหน้า
const TEXTS_KEY = "direkair_texts";
const ORIG_TEXT = new Map();
document.querySelectorAll("[data-edit]").forEach(el => ORIG_TEXT.set(el.dataset.edit, el.innerHTML));
const SAFE_TAGS = new Set(["B", "STRONG", "EM", "I", "BR"]);
// แปลงข้อความเป็น node ที่ปลอดภัย: เหลือแค่ตัวหนังสือ ตัวหนา ตัวเอียง และขึ้นบรรทัดใหม่
function safeNodes(html) {
  const tpl = document.createElement("template");
  tpl.innerHTML = html;
  const copy = (from, to) => from.childNodes.forEach(n => {
    if (n.nodeType === 3) to.append(n.textContent);
    else if (n.nodeType === 1 && SAFE_TAGS.has(n.tagName)) { const el = document.createElement(n.tagName); copy(n, el); to.append(el); }
    else if (n.nodeType === 1) copy(n, to);
  });
  const frag = document.createDocumentFragment();
  copy(tpl.content, frag);
  return frag;
}
function setText(el, html) {
  const box = document.createElement("div"); box.append(safeNodes(html));
  if (el.innerHTML !== box.innerHTML) el.replaceChildren(...box.childNodes);
}
let pageTexts = null;
function applyTexts(texts) {
  pageTexts = texts || null;
  if (document.body.classList.contains("editing")) return; // กำลังแก้อยู่ ไม่ทับสิ่งที่พิมพ์
  const mine = (texts && texts[LANG]) || {};
  document.querySelectorAll("[data-edit]").forEach(el => {
    const k = el.dataset.edit;
    setText(el, Object.prototype.hasOwnProperty.call(mine, k) ? fixTypos(mine[k]) : ORIG_TEXT.get(k));
  });
}
function rememberTexts(texts) {
  try { texts ? localStorage.setItem(TEXTS_KEY, JSON.stringify(texts)) : localStorage.removeItem(TEXTS_KEY); } catch {}
}
try { const cached = JSON.parse(localStorage.getItem(TEXTS_KEY) || "null"); if (cached) applyTexts(cached); } catch {}
const onSettingsTexts = d => { if (!d) return; applyTexts(d.texts); rememberTexts(d.texts); };
if (window.DirekairSettings) onSettingsTexts(window.DirekairSettings);
document.addEventListener("direkair:settings", e => onSettingsTexts(e.detail));
// ให้ตัวแก้ข้อความ (edit.js) ใช้ร่วม
window.DirekairText = { LANG, TOKEN_KEY, orig: ORIG_TEXT, safeNodes, setText, apply: applyTexts, remember: rememberTexts, get texts() { return pageTexts; } };

// แอดมินที่ล็อกอินอยู่: ปุ่ม "แก้ไขข้อความ" (โหลดตัวแก้เฉพาะตอนใช้ ลูกค้าทั่วไปไม่ต้องโหลด)
function startEditing() {
  if (window.DirekairEdit) return window.DirekairEdit.start();
  const sc = document.createElement("script");
  sc.src = "/assets/edit.js?v=1";
  sc.onload = () => window.DirekairEdit && window.DirekairEdit.start();
  document.body.append(sc);
}
if (hasToken && !(window.DirekairThemes && window.DirekairThemes.preview)) {
  const fab = document.createElement("button");
  fab.type = "button"; fab.className = "edit-fab"; fab.textContent = T.editText;
  fab.addEventListener("click", startEditing);
  document.body.append(fab);
  if (new URLSearchParams(location.search).has("edit")) startEditing();
}

// ===== สถิติ (นับจำนวนอย่างเดียว ไม่เก็บข้อมูลส่วนตัว) =====
// ไม่นับตอนแอดมินล็อกอินอยู่ และไม่นับในกรอบตัวอย่างของหน้าแอดมิน
function track(event) {
  if (hasToken || (window.DirekairThemes && window.DirekairThemes.preview)) return;
  const url = window.DIREKAIR_API + "/track";
  const body = JSON.stringify({ event, lang: LANG });
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: "text/plain" }))) return;
  } catch {}
  fetch(url, { method: "POST", headers: { "Content-Type": "text/plain" }, body, keepalive: true }).catch(() => {});
}
(() => {
  // นับผู้เข้าชมครั้งเดียวต่อเบราว์เซอร์ต่อวัน
  let last = null;
  try { last = localStorage.getItem("direkair_visit_day"); } catch {}
  if (last !== thaiToday()) {
    try { localStorage.setItem("direkair_visit_day", thaiToday()); } catch {}
    track("visit");
  }
})();
document.addEventListener("click", e => {
  const el = e.target.closest("a");
  if (!el) return;
  if (el.matches('.js-tel, a[href^="tel:"]')) track("call");
  else if (el.matches(".js-line")) track("line");
  else if (el.matches(".map-link")) track("map");
});

// โปสเตอร์ระบบแอร์: กดเพื่อดูภาพใหญ่ (โหลดภาพใหญ่ตอนเปิดครั้งแรก) กดพื้นที่ว่างหรือปุ่ม × เพื่อปิด
const posterBox = document.getElementById("posterBox");
document.getElementById("posterOpen").addEventListener("click", () => {
  const img = posterBox.querySelector("img");
  if (!img.src) img.src = img.dataset.src;
  posterBox.showModal();
});
posterBox.addEventListener("click", e => { if (e.target === posterBox) posterBox.close(); });
