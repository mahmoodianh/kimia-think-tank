// ---------- تصویر متحرک بالای صفحه: قلمِ لوگو «کیمیا» را امضا می‌کند ----------
// با عوض شدن زبان صفحه (ویژگی lang تگ html)، امضا به زبان همان صفحه از نو کشیده می‌شود.
(function () {
  const box = document.getElementById("heroArt");
  if (!box) return;

  const SIGN = {
    fa: { text: "کیمیا", font: "'Noto Nastaliq Urdu', 'Vazirmatn', serif", size: 74, weight: "700", baseline: 245 },
    en: { text: "Kimia", font: "'Great Vibes', 'Dancing Script', cursive", size: 122, weight: "400", baseline: 255 }
  };
  const SPEED = 95;             // px per second along the strokes while signing
  const PEN_H = 150;            // height of the pen
  const MAX_W = 280;            // widest the signature may be
  // the pen is the logo itself (images/logo.png, 179x419); its nib tip is at pixel (84.3, 412)
  const LOGO = { src: "images/logo.png", w: 179, h: 419, tipX: 84.3, tipY: 412 };
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const k = PEN_H / LOGO.h;
  const PEN = `<image href="${LOGO.src}" width="${(LOGO.w * k).toFixed(1)}" height="${PEN_H}"
    x="${(-LOGO.tipX * k).toFixed(1)}" y="${(-LOGO.tipY * k).toFixed(1)}"/>`;

  let raf = 0, runId = 0;

  const frame = () => `
<svg xmlns="${NS}" viewBox="0 0 500 420" role="img" direction="ltr" style="direction:ltr">
<defs>
  <radialGradient id="hHalo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#6cc5bf" stop-opacity=".22"/><stop offset="1" stop-color="#6cc5bf" stop-opacity="0"/></radialGradient>
  <linearGradient id="hSign" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9fbf7"/><stop offset=".5" stop-color="#8ee0d8"/><stop offset="1" stop-color="#3fb0a8"/></linearGradient>
  <filter id="hGlow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <!-- light outline around the logo (so its navy parts stand out on the dark header) + soft shadow -->
  <filter id="hShadow" x="-50%" y="-50%" width="200%" height="200%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="grow"/>
    <feFlood flood-color="#eaf6f5"/><feComposite in2="grow" operator="in" result="outline"/>
    <feDropShadow in="grow" dx="7" dy="11" stdDeviation="7" flood-color="#0b1a1e" flood-opacity=".45" result="shadow"/>
    <feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <clipPath id="hClip"><rect/></clipPath>
</defs>
<ellipse cx="250" cy="225" rx="230" ry="180" fill="url(#hHalo)"/>
<g class="hero-art__float">
  <g class="ink">
    <text class="sg" clip-path="url(#hClip)" fill="url(#hSign)" filter="url(#hGlow)" text-anchor="middle" x="250"></text>
    <path class="fl" fill="none" stroke="url(#hSign)" stroke-width="3.6" stroke-linecap="round" filter="url(#hGlow)"/>
    <circle class="dot" r="5.5" fill="#d9fbf7" opacity="0"/>
  </g>
  <g class="pen">
    <circle class="tip" r="7" fill="#8ee0d8" opacity="0"/>
    <g filter="url(#hShadow)"><g class="tilt">${PEN}</g></g>
  </g>
</g>
</svg>`;

  // Follow the signature's ink: for every column (in writing order) pick the ink run closest to the
  // previous one, go up and down tall strokes, and return a path the nib can travel at constant speed.
  function traceStrokes(S, size, b, rtl) {
    const K = 3, pad = 12;
    const cv = document.createElement("canvas");
    cv.width = Math.ceil((b.width + pad * 2) * K); cv.height = Math.ceil((b.height + pad * 2) * K);
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.setTransform(K, 0, 0, K, -(b.x - pad) * K, -(b.y - pad) * K);
    ctx.font = `${S.weight} ${size}px ${S.font}`;
    ctx.textAlign = "center";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.fillText(S.text, 250, S.baseline);
    const data = ctx.getImageData(0, 0, cv.width, cv.height).data;
    const runsAt = cx => {
      const runs = []; let top = -1;
      for (let y = 0; y <= cv.height; y++) {
        const ink = y < cv.height && data[(y * cv.width + cx) * 4 + 3] > 110;
        if (ink && top < 0) top = y;
        if (!ink && top >= 0) { runs.push([top / K + b.y - pad, y / K + b.y - pad]); top = -1; }
      }
      return runs;
    };
    const pts = [];
    let prevY = null, prevLen = 0;
    const tall = b.height * .32;
    for (let i = 0; i < cv.width; i += K) {
      const cx = rtl ? cv.width - 1 - i : i;
      const runs = runsAt(cx);
      if (!runs.length) continue;
      const x = cx / K + b.x - pad;
      const run = prevY == null
        ? runs.reduce((m, r) => (r[1] - r[0] > m[1] - m[0] ? r : m))
        : runs.reduce((m, r) => (Math.abs((r[0] + r[1]) / 2 - prevY) < Math.abs((m[0] + m[1]) / 2 - prevY) ? r : m));
      const len = run[1] - run[0], mid = (run[0] + run[1]) / 2;
      if (len > tall && prevLen <= tall) { // a tall stroke starts: run the nib up it and back
        pts.push({ x, y: run[1] - 3 }, { x, y: run[0] + 3 }, { x, y: mid });
      } else pts.push({ x, y: mid });
      prevY = mid; prevLen = len;
    }
    if (pts.length < 2) pts.push({ x: rtl ? b.x : b.x + b.width, y: b.y + b.height * .6 }, { x: rtl ? b.x : b.x + b.width, y: b.y + b.height * .6 });
    // smooth the small jitter
    const sm = pts.map((p, i) => {
      const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)];
      return { x: p.x, y: (a.y + 2 * p.y + c.y) / 4 };
    });
    const cum = [0];
    for (let i = 1; i < sm.length; i++) cum.push(cum[i - 1] + Math.hypot(sm[i].x - sm[i - 1].x, sm[i].y - sm[i - 1].y));
    const len = cum[cum.length - 1] || 1;
    const at = p => {
      const d = p * len;
      let i = 1;
      while (i < cum.length - 1 && cum[i] < d) i++;
      const f = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1);
      return { x: sm[i - 1].x + (sm[i].x - sm[i - 1].x) * f, y: sm[i - 1].y + (sm[i].y - sm[i - 1].y) * f };
    };
    return { pts: sm, len, at };
  }

  function start() {
    cancelAnimationFrame(raf);
    const id = ++runId;
    const lang = document.documentElement.lang === "en" ? "en" : "fa";
    const S = SIGN[lang];
    const rtl = lang === "fa";
    box.innerHTML = frame();
    const svg = box.querySelector("svg");
    svg.setAttribute("aria-label", S.text);
    const q = s => svg.querySelector(s);

    // --- the signature, centred and kept within MAX_W ---
    const sg = q(".sg");
    sg.textContent = S.text;
    sg.setAttribute("font-family", S.font);
    sg.setAttribute("font-weight", S.weight);
    sg.setAttribute("font-size", S.size);
    sg.setAttribute("y", S.baseline);
    let b = sg.getBBox();
    if (b.width > MAX_W) { sg.setAttribute("font-size", (S.size * MAX_W / b.width).toFixed(1)); b = sg.getBBox(); }

    // --- flourish: from the last stroke of the name, a loop, then a long sweep back underneath ---
    const fy = b.y + b.height + 2;
    const x0 = b.x, x1 = b.x + b.width;
    const d = rtl
      ? `M${x0 + 6} ${fy - 22} C${x0 - 30} ${fy} ${x0 - 10} ${fy + 30} ${x0 + 22} ${fy + 12}
         S${x0 + 40} ${fy - 18} ${x0 + 16} ${fy - 8} S${x0 + 60} ${fy + 20} ${x1 + 10} ${fy + 6} S${x1 + 50} ${fy - 8} ${x1 + 62} ${fy - 22}`
      : `M${x1 - 6} ${fy - 22} C${x1 + 30} ${fy} ${x1 + 10} ${fy + 30} ${x1 - 22} ${fy + 12}
         S${x1 - 40} ${fy - 18} ${x1 - 16} ${fy - 8} S${x1 - 60} ${fy + 20} ${x0 - 10} ${fy + 6} S${x0 - 50} ${fy - 8} ${x0 - 62} ${fy - 22}`;
    const fl = q(".fl");
    fl.setAttribute("d", d);
    const flLen = fl.getTotalLength();
    fl.setAttribute("stroke-dasharray", `${flLen.toFixed(1)} ${(flLen + 10).toFixed(1)}`);
    fl.setAttribute("stroke-dashoffset", flLen.toFixed(1));
    fl.setAttribute("opacity", 0);
    const endPt = fl.getPointAtLength(flLen);
    const dotAt = { x: endPt.x + (rtl ? 14 : -14), y: endPt.y - 14 };
    const dot = q(".dot");
    dot.setAttribute("cx", dotAt.x); dot.setAttribute("cy", dotAt.y);

    // --- where the ink really is: draw the name on a hidden canvas and follow its strokes column by column ---
    const stroke = traceStrokes(S, sg.getAttribute("font-size"), b, rtl);

    const clip = svg.querySelector("#hClip rect");
    clip.setAttribute("y", b.y - 30); clip.setAttribute("height", b.height + 60); clip.setAttribute("width", 0);
    clip.setAttribute("x", rtl ? x1 + 8 : x0 - 8);
    const setReveal = p => {
      const w = (b.width + 16) * p;
      clip.setAttribute("width", w);
      if (rtl) clip.setAttribute("x", x1 + 8 - w);
    };

    // --- timeline ---
    const REST = { x: rtl ? 405 : 395, y: 196 };
    const segs = [];
    let cur = REST;
    const lift = to => { const dist = Math.hypot(to.x - cur.x, to.y - cur.y); segs.push({ type: "lift", from: cur, to, dur: .35 + dist / 480 }); cur = to; };
    const wait = dur => segs.push({ type: "wait", dur });
    wait(.7);
    lift(stroke.pts[0]);
    segs.push({ type: "write", dur: stroke.len / SPEED });
    lift(fl.getPointAtLength(0));
    segs.push({ type: "flourish", dur: flLen / (SPEED * 2.6) });
    cur = endPt;
    lift(dotAt);
    segs.push({ type: "dot", dur: .25, at: dotAt });
    lift(REST);
    wait(2.4);
    segs.push({ type: "fade", dur: .8 });
    wait(.5);
    let total = 0;
    segs.forEach(s => { s.t0 = total; total += s.dur; });

    const pen = q(".pen"), tilt = q(".tilt"), ink = q(".ink"), tip = q(".tip");
    const place = (x, y, angle) => {
      pen.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      tilt.setAttribute("transform", `rotate(${angle.toFixed(1)})`);
    };

    // pen angle: standing upright at rest, held from below (like a normal pen) while signing
    const REST_ANG = 26, WRITE_ANG = 145;

    if (reduce) { // no motion: show the finished signature
      setReveal(1);
      fl.setAttribute("stroke-dashoffset", 0); fl.setAttribute("opacity", 1); dot.setAttribute("opacity", 1);
      place(REST.x, REST.y, REST_ANG);
      return;
    }

    const ease = p => (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
    let t = 0, last = performance.now();
    function tick(now) {
      if (id !== runId) return;
      t += Math.min(.05, (now - last) / 1000); // clamp so a hidden tab does not jump ahead
      last = now;
      if (t >= total) t = 0; // new loop
      const prog = s => Math.max(0, Math.min(1, (t - s.t0) / s.dur));

      // 1) ink state from the whole timeline every frame, so each loop starts clean
      let inkOpacity = 1;
      for (const s of segs) {
        const p = prog(s);
        if (s.type === "write") setReveal(p <= 0 ? 0 : p >= 1 ? 1 : Math.min(1, Math.abs(stroke.at(p).x - (rtl ? x1 : x0)) / b.width + .03));
        else if (s.type === "flourish") {
          fl.setAttribute("stroke-dashoffset", (flLen * (1 - p)).toFixed(1));
          fl.setAttribute("opacity", t > s.t0 ? 1 : 0);
        } else if (s.type === "dot") dot.setAttribute("opacity", p >= 1 ? 1 : 0);
        else if (s.type === "fade") inkOpacity = 1 - p;
      }
      ink.style.opacity = inkOpacity;

      // 2) the active step decides where the pen is
      const s = segs.find(z => t >= z.t0 && t < z.t0 + z.dur) || segs[segs.length - 1];
      const p = prog(s);
      let x = REST.x, y = REST.y, ang = REST_ANG + Math.sin(t * 2.2) * 2, writing = false;
      if (s.type === "lift") {
        const e = ease(p);
        x = s.from.x + (s.to.x - s.from.x) * e;
        y = s.from.y + (s.to.y - s.from.y) * e - Math.sin(Math.PI * p) * 22; // pen rises while moving
        const a0 = s.from === REST ? REST_ANG : WRITE_ANG, a1 = s.to === REST ? REST_ANG : WRITE_ANG;
        ang = a0 + (a1 - a0) * e;
      } else if (s.type === "write") {
        const pt = stroke.at(p);
        x = pt.x; y = pt.y;
        ang = WRITE_ANG + Math.sin(p * 40) * 3;
        writing = true;
      } else if (s.type === "flourish") {
        const pt = fl.getPointAtLength(flLen * p);
        x = pt.x; y = pt.y; ang = WRITE_ANG + Math.sin(p * 18) * 4; writing = true;
      } else if (s.type === "dot") {
        x = s.at.x; y = s.at.y + Math.sin(Math.PI * p) * 5; ang = WRITE_ANG;
      }
      tip.setAttribute("opacity", writing ? .55 : 0);
      place(x, y, ang);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  // wait for the signature fonts so the name is measured in its real shape
  const fontsReady = () => Promise.race([
    Promise.all([
      document.fonts.load("700 74px 'Noto Nastaliq Urdu'", "کیمیا"),
      document.fonts.load("400 122px 'Great Vibes'", "Kimia")
    ]),
    new Promise(r => setTimeout(r, 2500))
  ]).catch(() => {});

  fontsReady().then(start);
  new MutationObserver(() => fontsReady().then(start))
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
