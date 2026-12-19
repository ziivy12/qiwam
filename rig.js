// «قِوام» — محرك رسم حركات التمارين (هيكل ثنائي الأبعاد + حركيات عكسية IK)
// كل حركة = إطارات مفتاحية. الإطار: hip، والجذع بزاوية t (من الأعلى، موجب = للأمام) أو بنقطة كتف sh،
// والأطراف إما بنقطة هدف to (تُحل بالـ IK) أو بزاويتين a (من الأسفل، موجب = للأمام).
(function () {
  const L = { torso: 52, head: 11, ua: 30, fa: 28, th: 38, sh: 38 };
  const G = 180;
  const rad = (d) => (d * Math.PI) / 180;
  const lerp = (a, b, k) => a + (b - a) * k;
  const ease = (k) => 0.5 - Math.cos(Math.PI * k) / 2;

  function ik(root, tgt, a, b, bend) {
    const dx = tgt[0] - root[0], dy = tgt[1] - root[1];
    let d = Math.hypot(dx, dy);
    const th = Math.atan2(dy, dx);
    if (d >= a + b - 0.01) {
      const j = [root[0] + Math.cos(th) * a, root[1] + Math.sin(th) * a];
      return [j, [j[0] + Math.cos(th) * b, j[1] + Math.sin(th) * b]];
    }
    d = Math.max(d, Math.abs(a - b) + 0.01);
    const al = Math.acos(Math.min(1, Math.max(-1, (a * a + d * d - b * b) / (2 * a * d))));
    const ang = th + bend * al;
    return [[root[0] + Math.cos(ang) * a, root[1] + Math.sin(ang) * a], tgt];
  }
  function fk(root, a1, a2, A, B) {
    const j = [root[0] + Math.sin(rad(a1)) * A, root[1] + Math.cos(rad(a1)) * A];
    return [j, [j[0] + Math.sin(rad(a2)) * B, j[1] + Math.cos(rad(a2)) * B]];
  }

  // الوضعيات المساعدة
  const ST = { hip: [100, 104], t: 2, aN: { a: [8, 12] }, aF: { a: [-6, -2] }, lN: { to: [104, 180] }, lF: { to: [96, 180] } };
  const S = (o) => Object.assign({}, ST, o);
  const PU = (o) => Object.assign({ hip: [88, 146], t: 63, aN: { to: [134, 180] }, aF: { to: [128, 180] }, lN: { to: [20, 180] }, lF: { to: [16, 180] } }, o);

  const MOVES = {
    squat: { ms: 2400, f: [S({ aN: { to: [158, 58] }, aF: { to: [152, 60] } }), { hip: [76, 140], t: 42, aN: { to: [150, 92] }, aF: { to: [144, 94] }, lN: { to: [104, 180] }, lF: { to: [96, 180] } }] },
    lunge: { ms: 2600, f: [S({ aN: { a: [5, 5] }, aF: { a: [-5, -5] } }), { hip: [100, 136], t: 0, aN: { a: [5, 5] }, aF: { a: [-5, -5] }, lN: { to: [138, 180] }, lF: { to: [58, 180], k: 1 } }] },
    pushup: { ms: 2200, f: [PU({}), PU({ hip: [95, 168], t: 81 })] },
    kneepush: { ms: 2200, f: [PU({ hip: [74, 160], t: 52, lN: { to: [22, 178], k: -1 }, lF: { to: [18, 178], k: -1 } }), PU({ hip: [80, 172], t: 76, lN: { to: [22, 178], k: -1 }, lF: { to: [18, 178], k: -1 } })] },
    plank: { ms: 3200, f: [{ hip: [92, 162], t: 76, aN: { a: [2, 88] }, aF: { a: [-2, 86] }, lN: { to: [20, 178] }, lF: { to: [16, 178] } }, { hip: [92, 160], t: 76, aN: { a: [2, 88] }, aF: { a: [-2, 86] }, lN: { to: [20, 178] }, lF: { to: [16, 178] } }] },
    jacks: { ms: 900, front: 1, f: [{ hip: [100, 104], t: 0, aN: { to: [118, 150] }, aF: { to: [82, 150] }, lN: { to: [106, 180] }, lF: { to: [94, 180] } }, { hip: [100, 98], t: 0, aN: { to: [146, 4] }, aF: { to: [54, 4] }, lN: { to: [136, 180] }, lF: { to: [64, 180] } }] },
    crunch: { ms: 2000, f: [{ hip: [96, 172], sh: [46, 172], aN: { to: [96, 166] }, aF: { to: [92, 166] }, lN: { to: [132, 180], k: -1 }, lF: { to: [128, 180], k: -1 } }, { hip: [96, 172], sh: [58, 146], aN: { to: [116, 146] }, aF: { to: [112, 146] }, lN: { to: [132, 180], k: -1 }, lF: { to: [128, 180], k: -1 } }] },
    bridge: { ms: 2200, f: [{ hip: [92, 173], sh: [42, 173], aN: { a: [60, 90] }, aF: { a: [60, 90] }, lN: { to: [130, 180], k: -1 }, lF: { to: [126, 180], k: -1 } }, { hip: [94, 140], sh: [42, 170], aN: { a: [60, 90] }, aF: { a: [60, 90] }, lN: { to: [130, 180], k: -1 }, lF: { to: [126, 180], k: -1 } }] },
    climber: { ms: 700, f: [PU({ lN: { to: [112, 176], k: -1 } }), PU({ lF: { to: [108, 176], k: -1 } })] },
    burpee: { ms: 3600, loop: 1, f: [S({}), { hip: [84, 150], t: 50, aN: { to: [128, 180] }, aF: { to: [122, 180] }, lN: { to: [104, 180] }, lF: { to: [98, 180] } }, PU({ hip: [80, 146] }), { hip: [84, 150], t: 50, aN: { to: [128, 180] }, aF: { to: [122, 180] }, lN: { to: [104, 180] }, lF: { to: [98, 180] } }, S({ hip: [100, 86], aN: { to: [112, -8] }, aF: { to: [104, -8] }, lN: { to: [106, 164] }, lF: { to: [98, 164] } })] },
    highknees: { ms: 760, loop: 1, f: [S({ lN: { to: [124, 132], k: -1 }, aN: { a: [-30, 40] }, aF: { a: [40, 120] } }), S({ hip: [100, 102] }), S({ lF: { to: [120, 132], k: -1 }, aF: { a: [-30, 40] }, aN: { a: [40, 120] } }), S({ hip: [100, 102] })] },
    superman: { ms: 2400, f: [{ hip: [96, 172], sh: [146, 172], aN: { to: [198, 176] }, aF: { to: [194, 176] }, lN: { to: [24, 176] }, lF: { to: [20, 176] } }, { hip: [96, 170], sh: [146, 162], aN: { to: [196, 146] }, aF: { to: [192, 148] }, lN: { to: [26, 152] }, lF: { to: [22, 154] } }] },
    dip: { ms: 2200, prop: "chair", f: [{ hip: [80, 118], t: 4, aN: { to: [74, 124] }, aF: { to: [70, 124] }, lN: { to: [156, 180] }, lF: { to: [152, 180] } }, { hip: [80, 146], t: 6, aN: { to: [74, 124], k: 1 }, aF: { to: [70, 124], k: 1 }, lN: { to: [156, 180] }, lF: { to: [152, 180] } }] },
    wallsit: { ms: 3200, prop: "wall", f: [{ hip: [72, 138], t: 0, aN: { a: [10, 60] }, aF: { a: [6, 56] }, lN: { to: [112, 180] }, lF: { to: [108, 180] } }, { hip: [72, 137], t: 0, aN: { a: [10, 60] }, aF: { a: [6, 56] }, lN: { to: [112, 180] }, lF: { to: [108, 180] } }] },
    bench: { ms: 2400, prop: "bench", hold: "bar", f: [{ hip: [118, 128], sh: [66, 128], aN: { to: [70, 70] }, aF: { to: [66, 70] }, lN: { to: [150, 180] }, lF: { to: [146, 180] } }, { hip: [118, 128], sh: [66, 128], aN: { to: [72, 116], k: 1 }, aF: { to: [68, 116], k: 1 }, lN: { to: [150, 180] }, lF: { to: [146, 180] } }] },
    row: { ms: 2200, hold: "db", f: [{ hip: [92, 112], t: 72, aN: { to: [142, 158] }, aF: { to: [136, 158] }, lN: { to: [100, 180] }, lF: { to: [94, 180] } }, { hip: [92, 112], t: 72, aN: { to: [116, 112], k: -1 }, aF: { to: [136, 158] }, lN: { to: [100, 180] }, lF: { to: [94, 180] } }] },
    latpull: { ms: 2400, prop: "lat", hold: "bar", f: [{ hip: [96, 138], t: -6, aN: { to: [98, 26] }, aF: { to: [94, 26] }, lN: { to: [138, 180], k: -1 }, lF: { to: [134, 180], k: -1 } }, { hip: [96, 138], t: -12, aN: { to: [104, 80], k: 1 }, aF: { to: [100, 80], k: 1 }, lN: { to: [138, 180], k: -1 }, lF: { to: [134, 180], k: -1 } }] },
    ohp: { ms: 2200, hold: "db", f: [S({ aN: { to: [112, 50], k: 1 }, aF: { to: [108, 50], k: 1 } }), S({ aN: { to: [106, -6] }, aF: { to: [102, -6] } })] },
    rdl: { ms: 2600, hold: "bar", f: [S({ aN: { to: [106, 112] }, aF: { to: [102, 112] } }), { hip: [86, 108], t: 82, aN: { to: [136, 158] }, aF: { to: [132, 158] }, lN: { to: [104, 180] }, lF: { to: [98, 180] } }] },
    curl: { ms: 2000, hold: "db", f: [S({ aN: { to: [104, 110] }, aF: { a: [-4, -2] } }), S({ aN: { to: [122, 58], k: -1 }, aF: { a: [-4, -2] } })] },
    pushdown: { ms: 2000, prop: "cable", f: [S({ t: 8, aN: { to: [124, 70], k: -1 }, aF: { to: [120, 70], k: -1 } }), S({ t: 8, aN: { to: [112, 112] }, aF: { to: [108, 112] } })] },
    walk: { ms: 1100, loop: 1, f: [S({ lN: { to: [124, 180] }, lF: { to: [80, 178], k: 1 }, aN: { a: [-25, -10] }, aF: { a: [25, 50] } }), S({ hip: [100, 101], lN: { to: [104, 180] }, lF: { to: [104, 166], k: -1 } }), S({ lF: { to: [124, 180] }, lN: { to: [80, 178], k: 1 }, aF: { a: [-25, -10] }, aN: { a: [25, 50] } }), S({ hip: [100, 101], lF: { to: [104, 180] }, lN: { to: [104, 166], k: -1 } })] },
    bike: { ms: 1000, loop: 1, prop: "bike", f: [0, 1, 2, 3].map((i) => {
      const c = [112, 158], r = 17, a = (i * Math.PI) / 2;
      return { hip: [84, 112], t: 28, aN: { to: [140, 96] }, aF: { to: [136, 96] }, lN: { to: [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r], k: -1 }, lF: { to: [c[0] - Math.cos(a) * r, c[1] - Math.sin(a) * r], k: -1 } };
    }) },
  };

  function mixLimb(a, b, k) {
    if (a.to && b.to) return { to: [lerp(a.to[0], b.to[0], k), lerp(a.to[1], b.to[1], k)], k: k < 0.5 ? a.k : b.k };
    if (a.a && b.a) return { a: [lerp(a.a[0], b.a[0], k), lerp(a.a[1], b.a[1], k)] };
    return k < 0.5 ? a : b;
  }
  function mix(A, B, k) {
    const o = { hip: [lerp(A.hip[0], B.hip[0], k), lerp(A.hip[1], B.hip[1], k)] };
    if (A.sh && B.sh) o.sh = [lerp(A.sh[0], B.sh[0], k), lerp(A.sh[1], B.sh[1], k)];
    else o.t = lerp(A.t || 0, B.t || 0, k);
    for (const l of ["aN", "aF", "lN", "lF"]) o[l] = mixLimb(A[l], B[l], k);
    return o;
  }
  function solve(P, front) {
    const hip = P.hip;
    let sh, tAng;
    if (P.sh) { sh = P.sh; tAng = Math.atan2(sh[0] - hip[0], -(sh[1] - hip[1])); }
    else { tAng = rad(P.t || 0); sh = [hip[0] + Math.sin(tAng) * L.torso, hip[1] - Math.cos(tAng) * L.torso]; }
    const tl = Math.hypot(sh[0] - hip[0], sh[1] - hip[1]) || 1;
    const ux = (sh[0] - hip[0]) / tl, uy = (sh[1] - hip[1]) / tl;
    const head = [sh[0] + ux * (L.head + 5), sh[1] + uy * (L.head + 5)];
    const off = front ? 13 : 0, hoff = front ? 7 : 0;
    const shN = [sh[0] + off, sh[1]], shF = [sh[0] - off, sh[1]];
    const hpN = [hip[0] + hoff, hip[1]], hpF = [hip[0] - hoff, hip[1]];
    const limb = (root, spec, A, B, defBend) => spec.to ? ik(root, spec.to, A, B, spec.k || defBend) : fk(root, spec.a[0], spec.a[1], A, B);
    // الذراع: المرفق للخلف ؛ الساق: الركبة للأمام (حسب اتجاه الوجه لليمين)
    return {
      hip, sh, head,
      aN: [shN, ...limb(shN, P.aN, L.ua, L.fa, front ? -1 : 1)], aF: [shF, ...limb(shF, P.aF, L.ua, L.fa, 1)],
      lN: [hpN, ...limb(hpN, P.lN, L.th, L.sh, front ? 1 : -1)], lF: [hpF, ...limb(hpF, P.lF, L.th, L.sh, -1)],
    };
  }
  const pl = (p) => p.map((q) => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");

  function propSVG(name) {
    switch (name) {
      case "chair": return `<rect x="52" y="124" width="30" height="7" rx="2" class="rg-prop"/><line x1="56" y1="131" x2="56" y2="180" class="rg-propl"/><line x1="78" y1="131" x2="78" y2="180" class="rg-propl"/>`;
      case "wall": return `<rect x="50" y="20" width="10" height="160" class="rg-prop"/>`;
      case "bench": return `<rect x="40" y="134" width="100" height="8" rx="3" class="rg-prop"/><line x1="56" y1="142" x2="56" y2="180" class="rg-propl"/><line x1="124" y1="142" x2="124" y2="180" class="rg-propl"/>`;
      case "lat": return `<rect x="78" y="141" width="40" height="7" rx="3" class="rg-prop"/><line x1="98" y1="148" x2="98" y2="180" class="rg-propl"/><line x1="100" y1="-20" x2="100" y2="-6" class="rg-propl"/>`;
      case "cable": return `<line x1="100" y1="-20" x2="100" y2="-6" class="rg-propl"/>`;
      case "bike": return `<circle cx="112" cy="158" r="20" class="rg-wheel"/><path d="M80 118 L112 158 L144 98 M70 116 h22 M136 96 h14" class="rg-propl"/><line x1="112" y1="158" x2="112" y2="180" class="rg-propl"/>`;
      default: return "";
    }
  }

  function mount(el, moveName) {
    const M = MOVES[moveName] || MOVES.squat;
    const vb = ["pushup", "kneepush", "plank", "crunch", "bridge", "superman", "climber"].includes(moveName) ? "0 56 200 134" : "0 -24 200 214";
    el.innerHTML = `<svg viewBox="${vb}" class="rig" aria-hidden="true">
      <ellipse class="rg-shadow" cx="100" cy="182" rx="56" ry="5"/>
      <line x1="6" y1="181" x2="194" y2="181" class="rg-ground"/>
      ${propSVG(M.prop)}
      <polyline class="rg-far rg-l"/><polyline class="rg-far rg-a"/>
      <line class="rg-body"/><circle class="rg-head" r="${L.head}"/>
      <polyline class="rg-near rg-l2"/><polyline class="rg-near rg-a2"/>
      <g class="rg-hold"></g>
    </svg>`;
    const svg = el.firstElementChild;
    const q = (s) => svg.querySelector(s);
    const lF = q(".rg-l"), aF = q(".rg-a"), body = q(".rg-body"), head = q(".rg-head"), lN = q(".rg-l2"), aN = q(".rg-a2"), hold = q(".rg-hold"), shadow = q(".rg-shadow");
    let raf = 0, t0 = performance.now(), paused = false, pauseAt = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function frame(now) {
      const n = M.f.length;
      let A, B, k;
      const T = reduce ? 0 : ((((now - t0) % M.ms) + M.ms) % M.ms) / M.ms;
      if (M.loop) { const x = T * n, i = Math.floor(x); A = M.f[i % n]; B = M.f[(i + 1) % n]; k = ease(x - i); }
      else { k = ease(T < 0.5 ? T * 2 : 2 - T * 2); A = M.f[0]; B = M.f[1]; }
      const P = solve(mix(A, B, k), M.front);
      lF.setAttribute("points", pl(P.lF)); aF.setAttribute("points", pl(P.aF));
      lN.setAttribute("points", pl(P.lN)); aN.setAttribute("points", pl(P.aN));
      body.setAttribute("x1", P.hip[0]); body.setAttribute("y1", P.hip[1]); body.setAttribute("x2", P.sh[0]); body.setAttribute("y2", P.sh[1]);
      head.setAttribute("cx", P.head[0]); head.setAttribute("cy", P.head[1]);
      shadow.setAttribute("cx", P.hip[0]);
      if (M.hold === "db") hold.innerHTML = [P.aN[2], P.aF[2]].map((h) => `<rect x="${h[0] - 9}" y="${h[1] - 4}" width="18" height="8" rx="3" class="rg-db"/>`).join("");
      else if (M.hold === "bar") { const h = P.aN[2]; hold.innerHTML = `<circle cx="${h[0]}" cy="${h[1]}" r="7" class="rg-db"/>` + (M.prop === "lat" ? `<line x1="100" y1="-6" x2="${h[0]}" y2="${h[1]}" class="rg-cable"/>` : ""); }
      else if (M.prop === "cable") { const h = P.aN[2]; hold.innerHTML = `<line x1="100" y1="-6" x2="${h[0]}" y2="${h[1]}" class="rg-cable"/>`; }
      if (!paused && !reduce) raf = requestAnimationFrame(frame);
    }
    const p0 = paused; paused = true; frame(performance.now()); paused = p0;
    raf = requestAnimationFrame(frame);
    return {
      pause() { if (paused) return; paused = true; pauseAt = performance.now(); cancelAnimationFrame(raf); },
      play() { if (!paused) return; paused = false; t0 += performance.now() - pauseAt; raf = requestAnimationFrame(frame); },
      stop() { paused = true; cancelAnimationFrame(raf); },
    };
  }
  window.Rig = { mount, MOVES };
})();
