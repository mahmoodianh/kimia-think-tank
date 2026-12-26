// ---------- تصویر متحرک بالای صفحه: قلمِ لوگو «کیمیا» را امضا می‌کند ----------
// امضا از چند «حرکت قلم» ساخته شده (js/hero-sig.js، به ترتیب نوشتن). هر حرکت دقیقاً همان‌جا کشیده می‌شود
// که نوک قلم هست، پس جوهر هیچ‌وقت جلوتر از قلم ظاهر نمی‌شود.
// با عوض شدن زبان صفحه (ویژگی lang تگ html)، امضای همان زبان از نو کشیده می‌شود.
(function () {
  const box = document.getElementById("heroArt");
  if (!box || typeof SIG_PATHS === "undefined") return;

  const SPEED = 165;            // px per second along the strokes
  const PEN_H = 150;            // height of the pen
  // the pen is the logo itself (images/logo.png, 179x419); its nib tip is at pixel (84.3, 412)
  const LOGO = { src: "images/logo.png", w: 179, h: 419, tipX: 84.3, tipY: 412 };
  const REST = { x: 405, y: 190 };
  const REST_ANG = 26;          // standing upright above the signature
  const WRITE_ANG = 145;        // held from below, like a normal pen
  const NS = "http://www.w3.org/2000/svg";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const k = PEN_H / LOGO.h;

  let raf = 0, runId = 0;

  const frame = strokes => `
<svg xmlns="${NS}" viewBox="0 0 500 420" role="img" direction="ltr" style="direction:ltr">
<defs>
  <radialGradient id="hHalo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#6cc5bf" stop-opacity=".22"/><stop offset="1" stop-color="#6cc5bf" stop-opacity="0"/></radialGradient>
  <linearGradient id="hSign" gradientUnits="userSpaceOnUse" x1="120" y1="120" x2="420" y2="320">
    <stop offset="0" stop-color="#e6fffb"/><stop offset=".5" stop-color="#9be6df"/><stop offset="1" stop-color="#4fbab2"/>
  </linearGradient>
  <filter id="hGlow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  <!-- light outline around the logo (so its navy parts stand out on the dark header) + soft shadow -->
  <filter id="hShadow" x="-50%" y="-50%" width="200%" height="200%">
    <feMorphology in="SourceAlpha" operator="dilate" radius="2.2" result="grow"/>
    <feFlood flood-color="#eaf6f5"/><feComposite in2="grow" operator="in" result="outline"/>
    <feDropShadow in="grow" dx="7" dy="11" stdDeviation="7" flood-color="#0b1a1e" flood-opacity=".45" result="shadow"/>
    <feMerge><feMergeNode in="shadow"/><feMergeNode in="outline"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
</defs>
<ellipse cx="250" cy="225" rx="230" ry="180" fill="url(#hHalo)"/>
<g class="hero-art__float">
  <g class="ink" fill="none" stroke="url(#hSign)" stroke-linecap="round" stroke-linejoin="round" filter="url(#hGlow)">
    ${strokes.map(s => `<path d="${s.d}" stroke-width="${s.dot ? 7 : 4.4}" opacity="0"/>`).join("")}
  </g>
  <g class="pen">
    <circle class="tip" r="7" fill="#9be6df" opacity="0"/>
    <g filter="url(#hShadow)"><g class="tilt">
      <image href="${LOGO.src}" width="${(LOGO.w * k).toFixed(1)}" height="${PEN_H}" x="${(-LOGO.tipX * k).toFixed(1)}" y="${(-LOGO.tipY * k).toFixed(1)}"/>
    </g></g>
  </g>
</g>
</svg>`;

  function start() {
    cancelAnimationFrame(raf);
    const id = ++runId;
    const lang = document.documentElement.lang === "en" ? "en" : "fa";
    const strokes = SIG_PATHS[lang];
    box.innerHTML = frame(strokes);
    const svg = box.querySelector("svg");
    svg.setAttribute("aria-label", lang === "en" ? "Kimia" : "کیمیا");
    const q = s => svg.querySelector(s);
    const paths = [...svg.querySelectorAll(".ink path")];
    const lens = paths.map(p => p.getTotalLength());
    paths.forEach((p, i) => {
      p.setAttribute("stroke-dasharray", `${lens[i].toFixed(1)} ${(lens[i] + 20).toFixed(1)}`);
      p.setAttribute("stroke-dashoffset", lens[i].toFixed(1));
    });

    // --- timeline: wait, then for every stroke lift the pen to its start and draw it; back to rest, fade, repeat ---
    const segs = [];
    let cur = REST;
    const lift = (to, toRest) => {
      const dist = Math.hypot(to.x - cur.x, to.y - cur.y);
      segs.push({ type: "lift", from: cur, to, fromRest: cur === REST, toRest, dur: .45 + dist / 330 });
      cur = to;
    };
    segs.push({ type: "wait", dur: .7 });
    paths.forEach((p, i) => {
      lift(p.getPointAtLength(0));
      segs.push({ type: "draw", i, dur: strokes[i].dot ? .18 : .25 + lens[i] / SPEED });
      cur = p.getPointAtLength(lens[i]);
    });
    lift(REST, true);
    segs.push({ type: "wait", dur: 2.4 });
    segs.push({ type: "fade", dur: .8 });
    segs.push({ type: "wait", dur: .5 });
    let total = 0;
    segs.forEach(s => { s.t0 = total; total += s.dur; });

    const pen = q(".pen"), tilt = q(".tilt"), ink = q(".ink"), tip = q(".tip");
    const place = (x, y, a) => {
      pen.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      tilt.setAttribute("transform", `rotate(${a.toFixed(2)})`);
    };

    if (reduce) { // no motion: the finished signature, pen at rest
      paths.forEach(p => { p.setAttribute("stroke-dashoffset", 0); p.setAttribute("opacity", 1); });
      place(REST.x, REST.y, REST_ANG);
      return;
    }

    // nearly constant writing speed, a touch slower where a stroke starts and ends
    const drawEase = p => p - .3 * Math.sin(2 * Math.PI * p) / (2 * Math.PI);
    const ease = p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    let t = 0, last = performance.now(), ang = REST_ANG;

    function tick(now) {
      if (id !== runId) return;
      const dt = Math.min(.05, (now - last) / 1000); // clamp so a hidden tab does not jump ahead
      last = now;
      t += dt;
      if (t >= total) t = 0; // new loop
      const prog = s => Math.max(0, Math.min(1, (t - s.t0) / s.dur));

      // 1) ink: every stroke's state from the whole timeline, so each loop starts clean
      let inkOpacity = 1;
      for (const s of segs) {
        const p = prog(s);
        if (s.type === "draw") {
          paths[s.i].setAttribute("stroke-dashoffset", (lens[s.i] * (1 - drawEase(p))).toFixed(2));
          paths[s.i].setAttribute("opacity", t > s.t0 ? 1 : 0);
        } else if (s.type === "fade") inkOpacity = 1 - p;
      }
      ink.style.opacity = inkOpacity;

      // 2) the pen: the active step decides where it is and how it is held
      const s = segs.find(z => t >= z.t0 && t < z.t0 + z.dur) || segs[segs.length - 1];
      const p = prog(s);
      let x = REST.x, y = REST.y, target = REST_ANG + Math.sin(t * 1.8) * 2, writing = false;
      if (s.type === "lift") {
        const e = ease(p);
        const dist = Math.hypot(s.to.x - s.from.x, s.to.y - s.from.y);
        x = s.from.x + (s.to.x - s.from.x) * e;
        y = s.from.y + (s.to.y - s.from.y) * e - Math.sin(Math.PI * p) * Math.min(26, 8 + dist * .15); // pen rises while moving
        const a0 = s.fromRest ? REST_ANG : WRITE_ANG, a1 = s.toRest ? REST_ANG : WRITE_ANG;
        target = a0 + (a1 - a0) * e;
      } else if (s.type === "draw") {
        const path = paths[s.i], L = lens[s.i], l = L * drawEase(p);
        const pt = path.getPointAtLength(l);
        x = pt.x; y = pt.y;
        if (strokes[s.i].dot) { y -= Math.sin(Math.PI * p) * 4; target = WRITE_ANG; }
        else {
          // the hand turns a little with the direction of the stroke
          const a = path.getPointAtLength(Math.max(0, l - 3)), b = path.getPointAtLength(Math.min(L, l + 3));
          target = WRITE_ANG + 7 * Math.sin(Math.atan2(b.y - a.y, b.x - a.x));
        }
        writing = true;
      }
      // smooth the pen's angle (its position stays exactly on the ink)
      ang += (target - ang) * Math.min(1, dt * (s.type === "lift" ? 12 : 7));
      tip.setAttribute("opacity", writing ? .55 : 0);
      place(x, y, ang);
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
  }

  start();
  new MutationObserver(start).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
