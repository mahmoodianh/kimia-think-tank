// ---------- تصویر متحرک بالای صفحه: قلمِ لوگو «کیمیا» را امضا می‌کند ----------
// داده‌ها در js/hero-sig.js هستند: شکل برداری واقعی حروف + مسیر قلم به ترتیب نوشتن.
// حروف زیر یک «ماسک» پنهان‌اند و فقط جایی که نوک قلم از آن گذشته دیده می‌شوند؛ پس جوهر و قلم همیشه با هم‌اند.
// با عوض شدن زبان صفحه (ویژگی lang تگ html)، امضای همان زبان از نو نوشته می‌شود.
(function () {
  const box = document.getElementById("heroArt");
  if (!box || typeof SIG === "undefined") return;

  const SPEED = 430;            // px per second along the letters
  const HOLD = 5;               // seconds the finished signature stays before it is rewritten
  const PEN_H = 150;            // height of the pen
  // the pen is the logo (light version, 179x419); its nib tip is at pixel (84.3, 412)
  const LOGO = { src: "images/logo-white.png", w: 179, h: 419, tipX: 84.3, tipY: 412 };
  const REST_ANG = 24, WRITE_ANG = 146; // upright at rest; held from below while writing
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const k = PEN_H / LOGO.h;
  let raf = 0, runId = 0;

  const frame = S => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 420" role="img" direction="ltr" style="direction:ltr">
<defs>
  <radialGradient id="hHalo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#6cc5bf" stop-opacity=".2"/><stop offset="1" stop-color="#6cc5bf" stop-opacity="0"/></radialGradient>
  <linearGradient id="hInk" gradientUnits="userSpaceOnUse" x1="120" y1="80" x2="400" y2="340">
    <stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#bff1ec"/><stop offset="1" stop-color="#6cc5bf"/>
  </linearGradient>
  <mask id="hMask" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="420">
    <g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round">
      ${S.strokes.map(s => `<path class="brush" d="${s.d}" stroke-width="${s.w}"/>`).join("")}
    </g>
  </mask>
</defs>
<ellipse cx="250" cy="215" rx="235" ry="185" fill="url(#hHalo)"/>
<g class="ink">
  <path d="${S.ink}" fill="url(#hInk)" mask="url(#hMask)"/>
  ${S.dots.map(d => `<path class="dot" d="${d.d}" fill="url(#hInk)" opacity="0"/>`).join("")}
  <path class="fl" d="${S.flourish}" fill="none" stroke="#6cc5bf" stroke-width="3.2" stroke-linecap="round"/>
</g>
<g class="pen"><g class="tilt">
  <image href="${LOGO.src}" width="${(LOGO.w * k).toFixed(1)}" height="${PEN_H}" x="${(-LOGO.tipX * k).toFixed(1)}" y="${(-LOGO.tipY * k).toFixed(1)}"/>
</g></g>
</svg>`;

  function start() {
    cancelAnimationFrame(raf);
    const id = ++runId;
    const lang = document.documentElement.lang === "en" ? "en" : "fa";
    const S = SIG[lang];
    box.innerHTML = frame(S);
    const svg = box.querySelector("svg");
    svg.setAttribute("aria-label", lang === "en" ? "Kimia" : "کیمیا");
    const REST = { x: S.rest[0], y: S.rest[1] };

    // every drawn line: the brush strokes over the letters, then the flourish
    const lines = [...svg.querySelectorAll(".brush"), svg.querySelector(".fl")].map(el => {
      const len = el.getTotalLength();
      el.setAttribute("stroke-dasharray", `${len.toFixed(1)} ${(len + 40).toFixed(1)}`);
      el.setAttribute("stroke-dashoffset", len.toFixed(1));
      el.style.visibility = "hidden";
      return { el, len };
    });
    const dots = [...svg.querySelectorAll(".dot")];

    // --- timeline ---
    const segs = [];
    let cur = REST;
    const lift = (to, toRest) => {
      const dist = Math.hypot(to.x - cur.x, to.y - cur.y);
      segs.push({ type: "lift", from: cur, to, fromRest: cur === REST, toRest, dur: (cur === REST || toRest ? .34 : .1) + dist / 1100 });
      cur = to;
    };
    const drawLine = (i, speed) => {
      const L = lines[i];
      lift(L.el.getPointAtLength(0));
      segs.push({ type: "draw", i, dur: L.len / speed + .06 });
      cur = L.el.getPointAtLength(L.len);
    };
    segs.push({ type: "wait", dur: .25 });
    const speed = lang === "en" ? SPEED * 1.45 : SPEED; // the Latin script has much more pen travel
    for (let i = 0; i < lines.length - 1; i++) drawLine(i, speed);
    S.dots.forEach((d, i) => { lift({ x: d.x, y: d.y }); segs.push({ type: "dot", i, at: cur, dur: .09 }); });
    drawLine(lines.length - 1, SPEED * 1.5);
    lift(REST, true);
    segs.push({ type: "wait", dur: HOLD });
    segs.push({ type: "fade", dur: .35 });
    segs.push({ type: "wait", dur: .15 });
    let total = 0;
    segs.forEach(s => { s.t0 = total; total += s.dur; });

    const pen = svg.querySelector(".pen"), tilt = svg.querySelector(".tilt"), ink = svg.querySelector(".ink");
    const place = (x, y, a) => {
      pen.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      tilt.setAttribute("transform", `rotate(${a.toFixed(2)})`);
    };

    if (reduce) { // no motion: the finished signature, pen at rest
      lines.forEach(L => { L.el.setAttribute("stroke-dashoffset", 0); L.el.style.visibility = "visible"; });
      dots.forEach(d => d.setAttribute("opacity", 1));
      place(REST.x, REST.y, REST_ANG);
      return;
    }

    // writing: quick start, constant pace, soft landing; lifts: smooth in and out
    const drawEase = p => p - .22 * Math.sin(2 * Math.PI * p) / (2 * Math.PI);
    const ease = p => p * p * (3 - 2 * p);
    let t = 0, last = performance.now(), ang = REST_ANG;

    function tick(now) {
      if (id !== runId) return;
      const dt = Math.min(.05, (now - last) / 1000); // clamp so a hidden tab does not jump ahead
      last = now;
      t += dt;
      if (t >= total) t = 0; // write it again
      const prog = s => Math.max(0, Math.min(1, (t - s.t0) / s.dur));

      // 1) ink state from the whole timeline, so every loop starts clean
      let inkOpacity = 1;
      for (const s of segs) {
        if (s.type === "draw") {
          const L = lines[s.i];
          L.el.setAttribute("stroke-dashoffset", (L.len * (1 - drawEase(prog(s)))).toFixed(2));
          L.el.style.visibility = t > s.t0 ? "visible" : "hidden";
        } else if (s.type === "dot") dots[s.i].setAttribute("opacity", prog(s).toFixed(2));
        else if (s.type === "fade") inkOpacity = 1 - prog(s);
      }
      ink.style.opacity = inkOpacity;

      // 2) the pen
      const s = segs.find(z => t >= z.t0 && t < z.t0 + z.dur) || segs[segs.length - 1];
      const p = prog(s);
      let x = REST.x, y = REST.y + Math.sin(t * 1.6) * 3, target = REST_ANG + Math.sin(t * 1.6) * 1.5;
      if (s.type === "lift") {
        const e = ease(p), dist = Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y);
        x = s.from.x + (s.to.x - s.from.x) * e;
        y = s.from.y + (s.to.y - s.from.y) * e - Math.sin(Math.PI * p) * Math.min(20, 4 + dist * .12);
        target = (s.fromRest ? REST_ANG : WRITE_ANG) + ((s.toRest ? REST_ANG : WRITE_ANG) - (s.fromRest ? REST_ANG : WRITE_ANG)) * e;
      } else if (s.type === "draw") {
        const L = lines[s.i], l = L.len * drawEase(p);
        const pt = L.el.getPointAtLength(l);
        x = pt.x; y = pt.y;
        // the hand leans a little with the direction of the stroke
        const a = L.el.getPointAtLength(Math.max(0, l - 4)), b = L.el.getPointAtLength(Math.min(L.len, l + 4));
        target = WRITE_ANG + 6 * Math.sin(Math.atan2(b.y - a.y, b.x - a.x));
      } else if (s.type === "dot") {
        x = s.at.x; y = s.at.y - Math.sin(Math.PI * p) * 3; target = WRITE_ANG;
      }
      ang += (target - ang) * Math.min(1, dt * 14);
      place(x, y, ang);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  start();
  new MutationObserver(start).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  // click or tap the art to see it written again
  box.addEventListener("click", start);
})();
