// ---------- تصویر متحرک بالای صفحه: قلمِ لوگو «کیمیا» را امضا می‌کند ----------
// با عوض شدن زبان صفحه (ویژگی lang تگ html)، امضا به زبان همان صفحه از نو کشیده می‌شود.
(function () {
  const box = document.getElementById("heroArt");
  if (!box) return;

  const SIGN = {
    fa: { text: "کیمیا", font: "'Noto Nastaliq Urdu', 'Vazirmatn', serif", size: 92, weight: "700", baseline: 250 },
    en: { text: "Kimia", font: "'Great Vibes', 'Dancing Script', cursive", size: 150, weight: "400", baseline: 262 }
  };
  const SPEED = 70;             // px per second while signing
  const PEN_SCALE = 1.08;       // size of the pen
  const MAX_W = 330;            // widest the signature may be
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const PEN = `
    <g stroke="#eaf6f5" stroke-width="2.6" stroke-linejoin="round">
      <path d="M0 0L-27 -52Q-31 -62 -25 -74L-23 -86H0Z" fill="#6cc5bf" stroke="none"/>
      <path d="M0 0L27 -52Q31 -62 25 -74L23 -86H0Z" fill="#3e9f99" stroke="none"/>
      <path d="M0 0L-27 -52Q-31 -62 -25 -74L-23 -86H23L25 -74Q31 -62 27 -52Z" fill="none"/>
      <path d="M0 -3V-40" stroke="#f4fbfa" stroke-width="2.4"/>
      <ellipse cx="0" cy="-48" rx="5.5" ry="8" fill="#f4fbfa" stroke="none"/>
      <rect x="-25" y="-98" width="50" height="7" rx="2" fill="#6cc5bf"/>
      <path d="M0 -103H-25V-160A25 25 0 0 1 0 -185Z" fill="#6cc5bf" stroke="none"/>
      <path d="M0 -103H25V-160A25 25 0 0 0 0 -185Z" fill="#2f4a52" stroke="none"/>
      <path d="M-25 -103V-160A25 25 0 0 1 25 -160V-103Z" fill="none"/>
      <path d="M-16 -110V-158A16 16 0 0 1 -6 -173" stroke="#fff" stroke-opacity=".85" stroke-width="4" fill="none" stroke-linecap="round"/>
    </g>`;

  let raf = 0, runId = 0;

  const frame = () => `
<svg xmlns="${NS}" viewBox="0 0 500 420" role="img" direction="ltr" style="direction:ltr">
<defs>
  <radialGradient id="hHalo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#6cc5bf" stop-opacity=".22"/><stop offset="1" stop-color="#6cc5bf" stop-opacity="0"/></radialGradient>
  <linearGradient id="hSign" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d9fbf7"/><stop offset=".5" stop-color="#8ee0d8"/><stop offset="1" stop-color="#3fb0a8"/></linearGradient>
  <filter id="hGlow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="hShadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="8" dy="12" stdDeviation="8" flood-color="#0b1a1e" flood-opacity=".45"/></filter>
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
    <g filter="url(#hShadow)"><g class="tilt"><g transform="scale(${PEN_SCALE})">${PEN}</g></g></g>
  </g>
</g>
</svg>`;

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
    lift({ x: rtl ? x1 : x0, y: b.y + b.height * .6 });
    segs.push({ type: "write", dur: b.width / SPEED });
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
        if (s.type === "write") setReveal(p);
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
        const w = b.width * p;
        x = rtl ? x1 - w : x0 + w;
        // up and down strokes as the letters are formed
        y = b.y + b.height * (.56 + .24 * Math.sin(w / 6) + .08 * Math.sin(w / 2.3));
        ang = WRITE_ANG + Math.sin(w / 4) * 5;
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
      document.fonts.load("700 92px 'Noto Nastaliq Urdu'", "کیمیا"),
      document.fonts.load("400 150px 'Great Vibes'", "Kimia")
    ]),
    new Promise(r => setTimeout(r, 2500))
  ]).catch(() => {});

  fontsReady().then(start);
  new MutationObserver(() => fontsReady().then(start))
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
