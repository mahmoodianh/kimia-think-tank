// ---------- تصویر متحرک بالای صفحه: قلمِ لوگو یک جمله کوتاه می‌نویسد و «کیمیا» را امضا می‌کند ----------
// متن هر زبان در HERO_TEXT است. با عوض شدن زبان صفحه (ویژگی lang تگ html) انیمیشن با متن همان زبان از نو شروع می‌شود.
(function () {
  const box = document.getElementById("heroArt");
  if (!box) return;

  const HERO_TEXT = {
    fa: { lines: ["اندیشه برای دارو", "راهکار برای سلامت"], sign: "کیمیا",
          font: "'Noto Nastaliq Urdu', 'Vazirmatn', serif", size: 30, signFont: "'Noto Nastaliq Urdu', 'Vazirmatn', serif", signSize: 34 },
    en: { lines: ["Thinking for medicine,", "solutions for health."], sign: "Kimia",
          font: "'Dancing Script', cursive", size: 38, signFont: "'Great Vibes', 'Dancing Script', cursive", signSize: 66 }
  };
  const SPEED = 78;        // px per second while writing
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

  function frame() {
    return `
<svg xmlns="${NS}" viewBox="0 0 500 420" role="img" direction="ltr" style="direction:ltr">
<defs>
  <radialGradient id="hHalo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#6cc5bf" stop-opacity=".28"/><stop offset="1" stop-color="#6cc5bf" stop-opacity="0"/></radialGradient>
  <linearGradient id="hSheet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".11"/><stop offset="1" stop-color="#fff" stop-opacity=".04"/></linearGradient>
  <linearGradient id="hSign" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8f0eb"/><stop offset=".55" stop-color="#6cc5bf"/><stop offset="1" stop-color="#2a9d97"/></linearGradient>
  <filter id="hGlow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <filter id="hShadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="6" dy="10" stdDeviation="7" flood-color="#0b1a1e" flood-opacity=".45"/></filter>
  <clipPath id="hc0"><rect/></clipPath><clipPath id="hc1"><rect/></clipPath><clipPath id="hc2"><rect/></clipPath>
</defs>
<circle cx="250" cy="215" r="205" fill="url(#hHalo)"/>
<circle cx="250" cy="215" r="188" fill="none" stroke="#6cc5bf" stroke-opacity=".18" stroke-width="1.5" stroke-dasharray="3 9"/>
<g class="hero-art__float">
 <g transform="rotate(-3 250 215)">
  <rect x="58" y="92" width="370" height="256" rx="18" fill="url(#hSheet)" stroke="#6cc5bf" stroke-opacity=".38" stroke-width="1.5"/>
  <g stroke="#fff" stroke-opacity=".10" stroke-width="1.2"><path d="M80 174H408M80 240H408"/></g>
  <g class="ink">
    <text class="l0" clip-path="url(#hc0)" fill="#eef7f6"></text>
    <text class="l1" clip-path="url(#hc1)" fill="#eef7f6"></text>
    <text class="sg" clip-path="url(#hc2)" fill="url(#hSign)" filter="url(#hGlow)"></text>
    <path class="fl" fill="none" stroke="url(#hSign)" stroke-width="3" stroke-linecap="round" filter="url(#hGlow)"/>
    <circle class="dot" r="4.5" fill="#b8f0eb" opacity="0"/>
  </g>
  <g class="pen">
    <circle class="tip" r="6" fill="#6cc5bf" opacity=".45"/>
    <g filter="url(#hShadow)"><g class="tilt"><g transform="scale(.82)">${PEN}</g></g></g>
  </g>
 </g>
</g>
</svg>`;
  }

  function start() {
    cancelAnimationFrame(raf);
    const id = ++runId;
    const lang = document.documentElement.lang === "en" ? "en" : "fa";
    const T = HERO_TEXT[lang];
    const rtl = lang === "fa";
    box.innerHTML = frame();
    const svg = box.querySelector("svg");
    svg.setAttribute("aria-label", [...T.lines, T.sign].join(" "));
    const q = s => svg.querySelector(s);

    // --- place the text: two lines, then the signature at the end side ---
    const right = 398, left = 88;
    const setText = (el, str, font, size, y, anchorEnd) => {
      el.textContent = str;
      el.setAttribute("font-family", font);
      el.setAttribute("font-size", size);
      el.setAttribute("font-weight", "700");
      el.setAttribute("y", y);
      el.setAttribute("x", anchorEnd ? right : left);
      el.setAttribute("text-anchor", anchorEnd ? "end" : "start");
      // too wide for the sheet? shrink it
      const w = el.getBBox().width, max = right - left;
      if (w > max) el.setAttribute("font-size", (size * max / w).toFixed(1));
      return el.getBBox();
    };
    const b0 = setText(q(".l0"), T.lines[0], T.font, T.size, 166, rtl);
    const b1 = setText(q(".l1"), T.lines[1], T.font, T.size, 232, rtl);
    // signature sits on the opposite side from where the lines start (where a signature goes)
    const sg = q(".sg");
    sg.setAttribute("font-family", T.signFont); sg.setAttribute("font-size", T.signSize); sg.setAttribute("font-weight", rtl ? "700" : "400");
    sg.textContent = T.sign;
    sg.setAttribute("y", rtl ? 318 : 312);
    sg.setAttribute("text-anchor", rtl ? "start" : "end");
    sg.setAttribute("x", rtl ? 104 : 382);
    const b2 = sg.getBBox();

    // flourish under the signature: starts at its last stroke and sweeps back underneath with a loop
    const fy = b2.y + b2.height + 4;
    const fl = q(".fl");
    let d;
    if (rtl) {
      const x0 = b2.x, x1 = b2.x + b2.width;
      d = `M${x0 + 4} ${fy - 14} C${x0 - 22} ${fy + 2} ${x0 - 6} ${fy + 22} ${x0 + 18} ${fy + 8}
           S${x0 + 30} ${fy - 14} ${x0 + 12} ${fy - 6} S${x0 + 40} ${fy + 14} ${x1 + 30} ${fy + 4} S${x1 + 70} ${fy - 6} ${x1 + 86} ${fy - 16}`;
    } else {
      const x0 = b2.x, x1 = b2.x + b2.width;
      d = `M${x1 - 4} ${fy - 14} C${x1 + 22} ${fy + 2} ${x1 + 6} ${fy + 22} ${x1 - 18} ${fy + 8}
           S${x1 - 30} ${fy - 14} ${x1 - 12} ${fy - 6} S${x1 - 40} ${fy + 14} ${x0 - 30} ${fy + 4} S${x0 - 70} ${fy - 6} ${x0 - 86} ${fy - 16}`;
    }
    fl.setAttribute("d", d);
    const flLen = fl.getTotalLength();
    fl.setAttribute("stroke-dasharray", `${flLen.toFixed(1)} ${(flLen + 10).toFixed(1)}`);
    fl.setAttribute("stroke-dashoffset", flLen.toFixed(1));
    fl.setAttribute("opacity", 0);
    const endPt = fl.getPointAtLength(flLen);
    const dot = q(".dot");
    dot.setAttribute("cx", endPt.x + (rtl ? 10 : -10)); dot.setAttribute("cy", endPt.y - 10);

    // --- the timeline: each segment either reveals text, draws the flourish, moves the lifted pen, or waits ---
    const boxes = [b0, b1, b2];
    const clips = [0, 1, 2].map(i => svg.querySelector(`#hc${i} rect`));
    clips.forEach((r, i) => {
      const b = boxes[i];
      r.setAttribute("y", b.y - 20); r.setAttribute("height", b.height + 40); r.setAttribute("width", 0);
      r.setAttribute("x", rtl ? b.x + b.width + 6 : b.x - 6);
    });
    const REST = { x: rtl ? 388 : 110, y: 128 };
    const startOf = b => ({ x: rtl ? b.x + b.width : b.x, y: b.y + b.height * .62 });
    const endOf = b => ({ x: rtl ? b.x : b.x + b.width, y: b.y + b.height * .62 });
    const segs = [];
    let cur = REST;
    const lift = to => { const dist = Math.hypot(to.x - cur.x, to.y - cur.y); segs.push({ type: "lift", from: cur, to, dur: .25 + dist / 520 }); cur = to; };
    const wait = dur => segs.push({ type: "wait", dur });
    wait(.6);
    boxes.forEach((b, i) => {
      lift(startOf(b));
      segs.push({ type: "write", i, b, dur: b.width / (i === 2 ? SPEED * .8 : SPEED) });
      cur = endOf(b);
    });
    lift(fl.getPointAtLength(0));
    segs.push({ type: "flourish", dur: flLen / (SPEED * 2.2) });
    cur = endPt;
    lift({ x: endPt.x + (rtl ? 10 : -10), y: endPt.y - 10 });
    segs.push({ type: "dot", dur: .25, at: cur });
    lift(REST);
    wait(2.2);
    segs.push({ type: "fade", dur: .8 });
    wait(.5);
    let total = 0;
    segs.forEach(s => { s.t0 = total; total += s.dur; });

    const pen = q(".pen"), tilt = q(".tilt"), ink = q(".ink"), tip = q(".tip");
    const setReveal = (i, p) => {
      const b = boxes[i], w = (b.width + 12) * p;
      clips[i].setAttribute("width", w);
      if (rtl) clips[i].setAttribute("x", b.x + b.width + 6 - w);
    };
    const place = (x, y, angle) => {
      pen.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      tilt.setAttribute("transform", `rotate(${angle.toFixed(1)})`);
    };

    if (reduce) { // no motion: show the finished writing
      [0, 1, 2].forEach(i => setReveal(i, 1));
      fl.setAttribute("stroke-dashoffset", 0); fl.setAttribute("opacity", 1); dot.setAttribute("opacity", 1);
      place(REST.x, REST.y, 26);
      return;
    }

    // pen angle: standing upright above the sheet at rest, held from below (like a normal pen) while writing
    const REST_ANG = 26, WRITE_ANG = 145;
    const ease = p => (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
    let t = 0, last = performance.now();
    function tick(now) {
      if (id !== runId) return;
      t += Math.min(.05, (now - last) / 1000); // clamp so a hidden tab does not jump ahead
      last = now;
      if (t >= total) t = 0; // new loop
      const prog = s => Math.max(0, Math.min(1, (t - s.t0) / s.dur));

      // 1) state of the ink, computed from the whole timeline every frame (so a new loop starts clean)
      let inkOpacity = 1;
      for (const s of segs) {
        const p = prog(s);
        if (s.type === "write") setReveal(s.i, p);
        else if (s.type === "flourish") {
          fl.setAttribute("stroke-dashoffset", (flLen * (1 - p)).toFixed(1));
          fl.setAttribute("opacity", t > s.t0 ? 1 : 0); // hidden until the pen starts drawing it
        } else if (s.type === "dot") dot.setAttribute("opacity", p >= 1 ? 1 : 0);
        else if (s.type === "fade") inkOpacity = 1 - p;
      }
      ink.style.opacity = inkOpacity;

      // 2) the active step decides where the pen is
      const s = segs.find(z => t >= z.t0 && t < z.t0 + z.dur) || segs[segs.length - 1];
      const p = prog(s);
      let x = REST.x, y = REST.y, ang = REST_ANG + Math.sin(t * 9) * 2.5, writing = false;
      if (s.type === "lift") {
        const e = ease(p);
        x = s.from.x + (s.to.x - s.from.x) * e;
        y = s.from.y + (s.to.y - s.from.y) * e - Math.sin(Math.PI * p) * 18; // pen rises while moving
        const a0 = s.from === REST ? REST_ANG : WRITE_ANG, a1 = s.to === REST ? REST_ANG : WRITE_ANG;
        ang = a0 + (a1 - a0) * e;
      } else if (s.type === "write") {
        const b = s.b, w = b.width * p;
        x = rtl ? b.x + b.width - w : b.x + w;
        // up and down strokes as the letters are formed
        y = b.y + b.height * (.55 + .22 * Math.sin(w / 4.2) + .08 * Math.sin(w / 1.7));
        ang = WRITE_ANG + Math.sin(w / 3) * 5;
        writing = true;
      } else if (s.type === "flourish") {
        const pt = fl.getPointAtLength(flLen * p);
        x = pt.x; y = pt.y; ang = WRITE_ANG + Math.sin(p * 20) * 4; writing = true;
      } else if (s.type === "dot") {
        x = s.at.x; y = s.at.y + Math.sin(Math.PI * p) * 4; ang = WRITE_ANG;
      }
      tip.setAttribute("opacity", writing ? .55 : 0);
      place(x, y, ang);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  // wait for the handwriting fonts so the text is measured in its real shape
  const fontsReady = () => Promise.race([
    Promise.all([
      document.fonts.load("700 30px 'Noto Nastaliq Urdu'", "کیمیا"),
      document.fonts.load("700 38px 'Dancing Script'", "Kimia"),
      document.fonts.load("400 66px 'Great Vibes'", "Kimia")
    ]),
    new Promise(r => setTimeout(r, 2500))
  ]).catch(() => {});

  fontsReady().then(start);
  new MutationObserver(() => fontsReady().then(start))
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
