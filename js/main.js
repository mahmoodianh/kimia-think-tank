// متن‌ها و محتوای کارت‌ها در js/i18n.js هستند.
// این فایل در هر دو صفحه (index.html و cores.html) استفاده می‌شود؛
// هر بخش فقط وقتی اجرا می‌شود که عنصرش در صفحه وجود داشته باشد.

let lang = "fa";
const $ = id => document.getElementById(id);
const fmt = n => n.toLocaleString(lang === "fa" ? "fa-IR" : "en-US").replace(/[٬,]/g, "");
const img = i => `images/thumb${(i % 8) + 1}.svg`;
// تصویر موضوعی هر کارت (CARD_IMAGES در i18n.js)، وگرنه تصویر عمومی
const cardImg = (key, i, fallback) => (CARD_IMAGES[key] && CARD_IMAGES[key][i] ? `images/cards/${CARD_IMAGES[key][i]}.svg?v=1` : img(fallback));

// ---------- انیمیشن ورود ----------
const io = new IntersectionObserver(entries => {
  entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add("in");
    if (en.target.dataset.count) countUp(en.target);
    io.unobserve(en.target);
  });
}, { threshold: 0.15 });
const observe = root => root.querySelectorAll(".reveal, [data-count]").forEach(el => io.observe(el));

// ---------- شمارنده آمار ----------
function countUp(el) {
  const target = +el.dataset.count;
  let cur = 0;
  const inc = Math.max(1, Math.ceil(target / 60));
  const t = setInterval(() => {
    cur = Math.min(target, cur + inc);
    el.dataset.cur = cur;
    el.textContent = fmt(cur);
    if (cur >= target) clearInterval(t);
  }, 25);
}

// ---------- کارت‌های صفحه اصلی ----------
const slider = $("slider");

function renderCards() {
  const D = DATA[lang];
  document.querySelectorAll("[data-cards]").forEach((grid, gi) => {
    grid.innerHTML = D[grid.dataset.cards].map(([t, p, href, video], i) => {
      const external = href && /^https?:/.test(href);
      // ویدئوی آپارات: پخش‌کننده داخل خود کارت
      const media = video
        ? `<div class="card__video">
             <iframe src="https://www.aparat.com/video/video/embed/videohash/${video}/vt/frame"
                     title="${t}" loading="lazy" allowfullscreen
                     allow="autoplay; fullscreen; picture-in-picture"></iframe>
             <span class="card__badge">▶ ${UI[lang].video}</span>
           </div>`
        : grid.dataset.cards === "partners" && PARTNER_LOGOS[i]?.[0]?.photo
        ? (ph => `<div class="card__photo"><img src="images/partners/${ph.photo}" alt="${t}" loading="lazy" style="object-position:${ph.pos || "center"}">
             <a class="card__credit" href="${ph.url}" target="_blank" rel="noopener">${ph.credit}</a></div>`)(PARTNER_LOGOS[i][0])
        : grid.dataset.cards === "partners" && PARTNER_LOGOS[i]
        ? `<div class="card__logos">${PARTNER_LOGOS[i].map(f =>
             `<img src="images/partners/${f}" alt="${t}" loading="lazy">`).join("")}</div>`
        : `<img src="${cardImg(grid.dataset.cards, i, i + gi * 3)}" alt="" loading="lazy">`;
      const link = href
        ? `<a href="${href}" class="more"${external ? ' target="_blank" rel="noopener"' : ""}>${external ? UI[lang].watch : UI[lang].more}</a>`
        : "";
      return `
      <article class="card ${i === 0 && grid.dataset.cards !== "partners" ? "card--feature" : ""} ${grid.dataset.cards === "partners" ? "card--partner" : "reveal"}">
        ${media}
        <div class="card__body">
          <h4>${t}</h4>
          <p>${p}</p>
          ${link}
        </div>
      </article>`;
    }).join("");
    observe(grid);
  });

  renderPubs();

  if (slider) {
    slider.innerHTML = D.media.map(([tag, t], i) => `
      <div class="media">
        <span class="media__tag">${tag}</span>
        <img src="${cardImg("media", i, i + 4)}" alt="" loading="lazy">
        <h4>${t}</h4>
      </div>`).join("");
  }
}

// ---------- صفحه هسته‌های پژوهشی ----------
// ---------- انتشارات: کارت گزارش‌ها (کاور + عنوان) و پنجره خلاصه هر گزارش ----------
const COVER_V = 2; // اگر کاورها عوض شدند، این عدد را یکی بالا ببرید
function renderPubs() {
  const grid = $("pubGrid");
  if (!grid) return;
  const U = PUB_UI[lang];
  grid.innerHTML = PUBLICATIONS[lang].map(p => `
    <a class="pub" href="#pub-${p.id}" data-pub="${p.id}">
      <span class="pub__cover"><img src="images/publications/${p.cover}?v=${COVER_V}" alt="${p.title}" loading="lazy"></span>
      <span class="pub__kind">${U.kind}</span>
      <span class="pub__title">${p.title}</span>
      <span class="pub__read">${U.read} »</span>
    </a>`).join("");
  if (!grid.dataset.bound) {
    grid.dataset.bound = "1";
    grid.addEventListener("click", e => {
      const a = e.target.closest("[data-pub]");
      if (!a) return;
      e.preventDefault();
      openPub(a.dataset.pub);
    });
  }
  // اگر پنجره‌ای باز است (مثلاً هنگام تغییر زبان)، متنش را به‌روز کن
  const dlg = $("pubDialog");
  if (dlg?.open && dlg.dataset.pub) fillPub(dlg.dataset.pub);
}

function fillPub(id) {
  const p = PUBLICATIONS[lang].find(x => x.id === id);
  if (!p) return false;
  const U = PUB_UI[lang];
  const dlg = $("pubDialog");
  dlg.dataset.pub = id;
  $("pubCover").src = `images/publications/${p.cover}?v=${COVER_V}`;
  $("pubCover").alt = p.title;
  $("pubKind").textContent = U.kind;
  $("pubTitle").textContent = p.title;
  $("pubSumHead").textContent = U.summary;
  $("pubBody").innerHTML = p.paras.map(t => `<p>${t}</p>`).join("") +
    (p.notes ? `<div class="pub-notes"><b>${U.notes}</b><ol>${p.notes.map(n => `<li>${n}</li>`).join("")}</ol></div>` : "");
  $("pubClose").setAttribute("aria-label", U.close);
  return true;
}

function openPub(id) {
  const dlg = $("pubDialog");
  if (!dlg || !fillPub(id)) return;
  if (!dlg.open) dlg.showModal();
  dlg.querySelector(".pub-dialog__text").scrollTop = 0;
  dlg.querySelector(".pub-dialog__in").scrollTop = 0;
  history.replaceState(null, "", location.pathname + location.search + "#pub-" + id);
}

(function setupPubDialog() {
  const dlg = $("pubDialog");
  if (!dlg) return;
  const close = () => dlg.close();
  $("pubClose").addEventListener("click", close);
  dlg.addEventListener("click", e => { if (e.target === dlg) close(); }); // کلیک بیرون از کادر
  dlg.addEventListener("close", () => {
    if (location.hash.startsWith("#pub-")) history.replaceState(null, "", location.pathname + location.search + "#publications");
  });
})();

// ---------- صفحه اصلی: «محورها» (آیکون هر هسته، با لینک به صفحه همان هسته) ----------
function renderAxes() {
  const grid = $("axesGrid");
  if (!grid) return;
  grid.innerHTML = CORES[lang].map(c => `
    <a class="axis reveal" href="cores.html?c=${c.id}">
      <span class="axis__icon"><img src="images/${c.icon}.svg" alt=""></span>
      <span class="axis__title">${c.title}</span>
    </a>`).join("");
  observe(grid);
}

// گزارش‌های مرتبط با یک محور (در صفحه همان محور)
function corePubs(coreId) {
  const rel = PUBLICATIONS[lang].filter(p => p.core === coreId);
  if (!rel.length) return "";
  return `
        <div class="core__pubs reveal">
          <h3>${CORES_UI[lang].pubs}</h3>
          <ul>${rel.map(p => `
            <li><a href="pub.html?p=${p.id}">
              <img src="images/publications/${p.cover}?v=${COVER_V}" alt="" loading="lazy">
              <span><small>${PUB_UI[lang].kind}</small>${p.title}</span>
            </a></li>`).join("")}
          </ul>
        </div>`;
}

// ---------- صفحه هر گزارش: pub.html?p=<id> ----------
function renderPubPage() {
  const box = $("pubPage");
  if (!box) return;
  const U = PUB_UI[lang];
  const id = new URLSearchParams(location.search).get("p");
  const p = PUBLICATIONS[lang].find(x => x.id === id);
  $("pubBack").textContent = "« " + U.back;
  if (!p) {
    $("pubPageTitle").textContent = U.missing;
    $("pubPageKind").textContent = "";
    box.innerHTML = "";
    return;
  }
  document.title = `${p.title} | ${CORES_UI[lang].site}`;
  $("pubPageKind").textContent = U.kind;
  $("pubPageTitle").textContent = p.title;
  const core = p.core && CORES[lang].find(c => c.id === p.core);
  box.innerHTML = `
    <aside class="pub-page__side">
      <img class="pub-page__cover" src="images/publications/${p.cover}?v=${COVER_V}" alt="${p.title}">
      ${core ? `<a class="pub-page__axis" href="cores.html?c=${core.id}">
        <img src="images/${core.icon}.svg" alt=""><span><small>${U.axis}</small>${core.title}</span></a>` : ""}
    </aside>
    <article class="pub-page__text">
      <h2>${U.summary}</h2>
      ${p.paras.map(t => `<p>${t}</p>`).join("")}
      ${p.notes ? `<div class="pub-notes"><b>${U.notes}</b><ol>${p.notes.map(n => `<li>${n}</li>`).join("")}</ol></div>` : ""}
    </article>`;
}

function renderCores() {
  const list = $("coresList");
  if (!list) return;
  const U = CORES_UI[lang];
  // cores.html?c=<id> فقط همان هسته را نشان می‌دهد؛ بدون پارامتر، همه هسته‌ها
  const only = new URLSearchParams(location.search).get("c");
  const one = CORES[lang].find(c => c.id === only);
  const shown = one ? [one] : CORES[lang];
  $("coresTitle").textContent = U.pageTitle;
  $("coresIntro").textContent = U.pageIntro;
  $("coreTabs").innerHTML =
    `<a href="cores.html" class="${one ? "" : "active"}">${U.all}</a>` +
    CORES[lang].map(c =>
      `<a href="cores.html?c=${c.id}" class="${one && one.id === c.id ? "active" : ""}"><img src="images/${c.icon}.svg" alt="">${c.title}</a>`).join("");
  if (one) document.title = `${one.title} | ${U.site}`;

  list.innerHTML = shown.map((c, ci) => `
    <section class="core ${ci % 2 ? "section--alt" : ""}" id="${c.id}">
      <div class="container">
        <div class="core__head reveal">
          <img src="images/${c.icon}.svg" alt="">
          <div>
            <h2>${c.title}</h2>
            ${c.subtitle ? `<p class="core__sub">${c.subtitle}</p>` : ""}
          </div>
        </div>
        <div class="core__body reveal">
          <div class="core__desc">${c.desc.map(d => `<p>${d}</p>`).join("")}</div>
          <div class="core__focus">
            <h3>${c.listTitle}</h3>
            <ul>${c.list.map(f => `<li>${f}</li>`).join("")}</ul>
          </div>
        </div>
        ${corePubs(c.id)}
      </div>
    </section>`).join("");
  observe(list);
}

function scrollToHash() {
  // لینک مستقیم به یک گزارش (#pub-<id>): رفتن به بخش انتشارات و باز کردن پنجره همان گزارش
  if (location.hash.startsWith("#pub-")) {
    $("publications")?.scrollIntoView();
    openPub(location.hash.slice(5));
    return;
  }
  const t = location.hash && document.querySelector(location.hash);
  if (t) t.scrollIntoView();
}

// ---------- ترجمه متن‌های ثابت صفحه ----------
// متن فارسی اصلی هر بخش یک بار ذخیره می‌شود و با DICT به انگلیسی برگردانده می‌شود.
const SKIP = new Set(["SCRIPT", "STYLE"]);
const textNodes = [];
const attrNodes = [];
(function collect() {
  const dynamic = "[data-cards], #pubGrid, #pubDialog, #slider, #coresList, #coreTabs, #axesGrid, #pubPage, #pubPageTitle, #pubPageKind, #pubBack";
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const n = walker.currentNode;
    const key = n.nodeValue.trim();
    if (!key || SKIP.has(n.parentElement.tagName) || n.parentElement.closest(dynamic)) continue;
    if (key in DICT) textNodes.push({ n, orig: n.nodeValue, key });
  }
  document.querySelectorAll("[placeholder], [aria-label], img[alt]").forEach(el =>
    ["placeholder", "aria-label", "alt"].forEach(a => {
      const v = el.getAttribute(a);
      if (v && v in DICT) attrNodes.push({ el, a, v });
    })
  );
})();
const origTitle = document.title;

function translateStatic() {
  const en = lang === "en";
  textNodes.forEach(({ n, orig, key }) => (n.nodeValue = en ? orig.replace(key, DICT[key]) : orig));
  attrNodes.forEach(({ el, a, v }) => el.setAttribute(a, en ? DICT[v] : v));
  document.title = en ? DICT[origTitle] || origTitle : origTitle;
}

// ---------- اسلایدشوی خودکار (همکاری‌های نهادی و انتشارات) ----------
// کارت‌ها در یک ردیف؛ هر چند ثانیه یک کارت جلو می‌رود و بعد از آخری بی‌وقفه به اولی برمی‌گردد.
function createAutoSlider({ box, dots, prev, next, item, delay = 3500 }) {
  box = $(box); dots = $(dots);
  if (!box) return { reset() {} };
  const track = box.firstElementChild;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0, count = 0, perView = 1, timer = null, paused = false;

  const gap = () => parseFloat(getComputedStyle(track).columnGap) || 0;
  const step = () => (track.querySelector(item)?.offsetWidth || 0) + gap();
  const sign = () => (document.documentElement.dir === "rtl" ? 1 : -1);

  function place(animate) {
    track.style.transition = animate ? "" : "none";
    track.style.transform = `translateX(${sign() * index * step()}px)`;
    if (!animate) track.offsetHeight; // apply instantly before re-enabling transitions
    track.style.transition = "";
    dots?.querySelectorAll("button").forEach((d, i) => d.classList.toggle("active", i === index % count));
  }

  function go(to) {
    index = to;
    if (index < 0) {            // before the first card: jump to the clones at the end, then step back
      index = count;
      place(false);
      index = count - 1;
    }
    place(true);
  }

  // after sliding onto the cloned cards, snap back to the real ones without animation
  track.addEventListener("transitionend", e => {
    if (e.target === track && index >= count) { index -= count; place(false); }
  });

  function start() {
    stop();
    if (!reduce && !paused && count > perView) timer = setInterval(() => go(index + 1), delay);
  }
  function stop() { clearInterval(timer); timer = null; }

  function reset() {
    // remove old clones, measure, then clone the first cards to the end for a seamless loop
    track.querySelectorAll(".clone").forEach(c => c.remove());
    const cards = [...track.querySelectorAll(item)];
    count = cards.length;
    if (!count) return;
    perView = Math.max(1, Math.round((box.clientWidth + gap()) / step()));
    if (count > perView) cards.slice(0, perView).forEach(c => {
      const k = c.cloneNode(true);
      k.classList.add("clone"); k.setAttribute("aria-hidden", "true");
      (k.matches("a") ? [k] : []).concat([...k.querySelectorAll("a")]).forEach(a => a.tabIndex = -1);
      track.appendChild(k);
    });
    if (dots) {
      dots.innerHTML = count > perView ? cards.map((_, i) => `<button aria-label="${i + 1}"></button>`).join("") : "";
      dots.querySelectorAll("button").forEach((d, i) => d.onclick = () => { go(i); start(); });
    }
    index = count > perView ? Math.min(index % count, count - 1) : 0;
    place(false);
    start();
  }

  $(next)?.addEventListener("click", () => { go(index + 1); start(); });
  $(prev)?.addEventListener("click", () => { go(index - 1); start(); });
  box.addEventListener("mouseenter", () => { paused = true; stop(); });
  box.addEventListener("mouseleave", () => { paused = false; start(); });
  box.addEventListener("focusin", () => { paused = true; stop(); });
  box.addEventListener("focusout", () => { paused = false; start(); });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(reset, 200); });

  // swipe on touch screens
  let x0 = null;
  box.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  box.addEventListener("touchend", e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(index + (dx * sign() > 0 ? 1 : -1));
    start();
  });

  return { reset };
}

const partnerSlider = createAutoSlider({ box: "partnerSlider", dots: "partnerDots", prev: "partnerPrev", next: "partnerNext", item: ".card" });
const pubSlider = createAutoSlider({ box: "pubSlider", dots: "pubDots", prev: "pubPrev", next: "pubNext", item: ".pub", delay: 4000 });

// ---------- تغییر زبان ----------
function setLang(l) {
  lang = l;
  const html = document.documentElement;
  html.classList.add("no-anim");
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove("no-anim")));
  html.lang = l;
  html.dir = l === "fa" ? "rtl" : "ltr";
  translateStatic();
  renderCards();
  renderCores();
  renderAxes();
  renderPubPage();
  $("langToggle").textContent = UI[l].switchTo;
  $("year").textContent = fmt(UI[l].year);
  document.querySelectorAll("[data-count]").forEach(el => {
    if (el.dataset.cur) el.textContent = fmt(+el.dataset.cur);
  });
  // دکمه‌های اسلایدرها: «بعدی» همیشه در جهت خواندن
  [["prev", "next"], ["partnerPrev", "partnerNext"], ["pubPrev", "pubNext"]].forEach(([p, n]) => {
    if (!$(p)) return;
    $(p).textContent = l === "fa" ? "›" : "‹";
    $(n).textContent = l === "fa" ? "‹" : "›";
  });
  partnerSlider.reset();
  pubSlider.reset();
  try { localStorage.setItem("lang", l); } catch (e) {}
  const url = new URL(location);
  l === "en" ? url.searchParams.set("lang", "en") : url.searchParams.delete("lang");
  history.replaceState(null, "", url);
}

$("langToggle").addEventListener("click", e => {
  e.preventDefault();
  setLang(lang === "fa" ? "en" : "fa");
});

let saved = new URLSearchParams(location.search).get("lang");
if (!saved) { try { saved = localStorage.getItem("lang"); } catch (e) {} }
setLang(saved === "en" ? "en" : "fa");
scrollToHash();

// ---------- اسلایدر ----------
if (slider) {
  const step = () => (slider.querySelector(".media")?.offsetWidth || 300) + 22;
  const forward = () => (lang === "fa" ? -1 : 1);
  $("next").onclick = () => slider.scrollBy({ left: forward() * step() });
  $("prev").onclick = () => slider.scrollBy({ left: -forward() * step() });
}

// ---------- منوی موبایل ----------
const nav = $("nav");
const overlay = $("overlay");
const toggleNav = open => {
  nav.classList.toggle("open", open);
  overlay.classList.toggle("show", open);
  document.body.classList.toggle("nav-open", open); // جلوگیری از اسکرول صفحه پشت منو
};
$("navOpen").onclick = () => toggleNav(true);
$("navClose").onclick = () => toggleNav(false);
overlay.onclick = () => toggleNav(false);
document.querySelectorAll(".chev").forEach(c =>
  c.addEventListener("click", () => c.parentElement.classList.toggle("open"))
);
// با انتخاب لینکی که به همین صفحه می‌رود، منوی موبایل بسته شود
nav.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", () => toggleNav(false)));

// ---------- جستجو ----------
// نمایه جستجو از همه بخش‌های سایت ساخته می‌شود: محورها، انتشارات، رویدادها، دستاوردها، همکاری‌ها،
// تازه‌ها، صفحه «درباره ما» (با خواندن about.html) و اطلاعات تماس فوتر. نتایج هنگام تایپ نمایش داده می‌شوند.
const search = $("search");
const searchInput = search.querySelector("input");
const searchResults = document.createElement("div");
searchResults.className = "search__results";
searchResults.setAttribute("aria-live", "polite");
search.appendChild(searchResults);

const SEARCH_UI = {
  fa: { none: "نتیجه‌ای پیدا نشد.", hint: "مثلاً: فارماکوویژیلانس، دیه، کمبود دارو، داروخانه", count: n => `${fmt(n)} نتیجه`,
        g: { cores: "محورها", pubs: "انتشارات", events: "رویدادها", achievements: "دستاوردها", partners: "همکاری‌های نهادی",
             news: "تازه‌ها", about: "درباره ما", contact: "ارتباط با ما" } },
  en: { none: "No results found.", hint: "e.g. pharmacovigilance, diya, drug shortage, pharmacy", count: n => `${n} result${n === 1 ? "" : "s"}`,
        g: { cores: "Research areas", pubs: "Publications", events: "Events", achievements: "Achievements", partners: "Institutional partners",
             news: "News", about: "About us", contact: "Contact us" } }
};

// یکسان‌سازی حروف عربی/فارسی، ارقام و نیم‌فاصله (طول متن تغییر نمی‌کند تا هایلایت درست بماند)
const CHAR_MAP = { "ي": "ی", "ى": "ی", "ك": "ک", "ة": "ه", "أ": "ا", "إ": "ا", "آ": "ا", "ؤ": "و", "‌": " ", "‏": " ", " ": " " };
const norm = s => s.replace(/[٠-٩۰-۹]/g, d => String((d.charCodeAt(0) & 0xf) % 10))
  .replace(/[يىكةأإآؤ‌‏ ]/g, c => CHAR_MAP[c]).toLowerCase();
const stripTags = s => String(s || "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const escapeHtml = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let aboutDocs = null; // بخش‌های صفحه «درباره ما» که یک بار خوانده می‌شوند
function loadAbout() {
  if (aboutDocs) return Promise.resolve();
  const fromDoc = doc => {
    aboutDocs = [];
    doc.querySelectorAll("main section[id]").forEach(sec => {
      const head = sec.querySelector("h2");
      const parts = [...sec.querySelectorAll("h3, h4, p, li, .eyebrow")].map(e => e.textContent.trim()).filter(Boolean);
      if (head) aboutDocs.push({ id: sec.id, title: head.textContent.trim(), parts });
    });
  };
  if (location.pathname.endsWith("about.html")) { fromDoc(document); return Promise.resolve(); }
  return fetch("about.html").then(r => r.text())
    .then(t => fromDoc(new DOMParser().parseFromString(t, "text/html")))
    .catch(() => { aboutDocs = []; });
}

function buildIndex() {
  const D = DATA[lang], U = SEARCH_UI[lang].g, en = lang === "en";
  const tr = s => (en && DICT[s]) || s;
  const items = [];
  const add = (group, title, text, url) => items.push({ group, title: stripTags(title), text: stripTags(text), url });

  CORES[lang].forEach(c => add(U.cores, c.title, [c.subtitle, ...c.desc, c.listTitle, ...c.list].join(" "), `cores.html?c=${c.id}`));
  PUBLICATIONS[lang].forEach(p => add(U.pubs, p.title, [...p.paras, ...(p.notes || [])].join(" "), `pub.html?p=${p.id}`));
  const local = href => href && !/^https?:/.test(href);
  D.events.forEach(([t, p, href]) => add(U.events, t, p, local(href) ? href : "index.html#events"));
  D.pubs.forEach(([t, p, href]) => add(U.achievements, t, p, local(href) ? href : "index.html#achievements"));
  D.partners.forEach(([t, p]) => add(U.partners, t, p, "index.html#partners"));
  D.media.forEach(([tag, t]) => add(U.news, t, tag, "index.html#news"));
  (aboutDocs || []).forEach(s => add(U.about, tr(s.title), s.parts.map(tr).join(" "), `about.html#${s.id}`));
  const foot = $("footer");
  if (foot) {
    const c = foot.querySelector(".contact");
    add(U.contact, en ? "Contact us" : "ارتباط با ما", c ? c.textContent : "", "#footer");
  }
  return items;
}

function snippet(text, terms) {
  const n = norm(text);
  let at = -1;
  for (const t of terms) { const i = n.indexOf(t); if (i >= 0 && (at < 0 || i < at)) at = i; }
  if (at < 0) return text.slice(0, 140) + (text.length > 140 ? "…" : "");
  const from = Math.max(0, at - 60), to = Math.min(text.length, at + 110);
  return (from ? "…" : "") + text.slice(from, to) + (to < text.length ? "…" : "");
}

function highlight(text, terms) {
  const n = norm(text);
  const marks = new Array(text.length).fill(false);
  terms.forEach(t => { let i = n.indexOf(t); while (i >= 0) { for (let k = 0; k < t.length; k++) marks[i + k] = true; i = n.indexOf(t, i + t.length); } });
  let out = "", open = false;
  for (let i = 0; i < text.length; i++) {
    if (marks[i] && !open) { out += "<mark>"; open = true; }
    if (!marks[i] && open) { out += "</mark>"; open = false; }
    out += escapeHtml(text[i]);
  }
  return out + (open ? "</mark>" : "");
}

function runSearch() {
  const S = SEARCH_UI[lang];
  const terms = norm(searchInput.value).split(/\s+/).filter(t => t.length > 1 || /\d/.test(t));
  search.classList.toggle("has-results", terms.length > 0);
  if (!terms.length) { searchResults.innerHTML = `<p class="search__hint">${S.hint}</p>`; return; }
  const hits = buildIndex().map(it => {
    const nt = norm(it.title), nx = norm(it.text);
    if (!terms.every(t => nt.includes(t) || nx.includes(t))) return null;
    const phrase = terms.join(" ");
    const score = terms.reduce((s, t) => s + (nt.includes(t) ? 5 : 0) + Math.min(nx.split(t).length - 1, 5), 0)
      + (terms.length > 1 ? (nt.includes(phrase) ? 25 : 0) + (nx.includes(phrase) ? 10 : 0) : 0);
    return { ...it, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score);
  if (!hits.length) { searchResults.innerHTML = `<p class="search__none">${S.none}</p>`; return; }
  searchResults.innerHTML = `<p class="search__count">${S.count(hits.length)}</p>` + hits.slice(0, 30).map(h => `
    <a class="search__hit" href="${h.url}">
      <span class="search__group">${h.group}</span>
      <strong>${highlight(h.title, terms)}</strong>
      <span class="search__snip">${highlight(snippet(h.text, terms), terms)}</span>
    </a>`).join("");
}

let searchTimer;
searchInput.addEventListener("input", () => { clearTimeout(searchTimer); searchTimer = setTimeout(runSearch, 120); });
search.querySelector("form").addEventListener("submit", e => {
  e.preventDefault();
  const first = searchResults.querySelector(".search__hit");
  if (first) first.click();
});
// با کلیک روی نتیجه، پنجره جستجو بسته شود (برای لینک‌هایی که در همین صفحه می‌مانند)
searchResults.addEventListener("click", e => { if (e.target.closest(".search__hit")) search.classList.remove("open"); });

$("searchOpen").onclick = () => {
  search.classList.add("open");
  loadAbout().then(runSearch);
  setTimeout(() => searchInput.focus(), 200);
};
$("searchClose").onclick = () => search.classList.remove("open");

// ---------- مودال ویدئو ----------
const modal = $("modal");
if (modal) {
  $("playBtn").onclick = () => modal.classList.add("open");
  $("modalClose").onclick = () => modal.classList.remove("open");
  modal.onclick = e => { if (e.target === modal) modal.classList.remove("open"); };
}

document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    search.classList.remove("open");
    modal?.classList.remove("open");
    toggleNav(false);
  }
});

// ---------- هدر چسبان ----------
const header = $("header");
addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 20));

observe(document);
