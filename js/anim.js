/* Sabin Hashmi · canvas animations. One shared rAF loop; scenes run only while visible. */
(() => {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const R = Math.random;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => 1 - Math.pow(1 - cl(t, 0, 1), 3);
  const eio = t => { t = cl(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const gauss = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const MONO = "'Geist Mono', ui-monospace, monospace", SANS = 'Archivo, system-ui, sans-serif';

  /* ---------- theme colours ---------- */
  const K = {};
  const readK = () => {
    const s = getComputedStyle(document.documentElement);
    ['bg', 'sf', 'sf2', 'ink', 'mu', 'fa', 'ln', 'st', 'ac', 'red', 'amb', 'blu'].forEach(k => K[k] = s.getPropertyValue('--' + k).trim());
  };
  readK();

  const txt = (x, s, X, Y, col, al = 'left', sz = 11, f = MONO, w = '') => { x.font = `${w} ${sz}px ${f}`; x.fillStyle = col; x.textAlign = al; x.fillText(s, X, Y); x.textAlign = 'left'; };
  const rr = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h); };

  /* ---------- runtime ---------- */
  const scenes = [];
  let px = -1e4, py = -1e4;
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true });
  document.addEventListener('pointerleave', () => { px = py = -1e4; });

  function Scene(el, impl) {
    const cv = document.createElement('canvas');
    el.prepend(cv);
    const s = { el, cv, impl: null, vis: false, started: false, t0: 0, W: 0, H: 0, mx: -1e4, my: -1e4 };
    s.fit = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      s.x = cv.getContext('2d'); s.x.setTransform(d, 0, 0, d, 0, 0);
      s.W = r.width; s.H = r.height;
    };
    s.start = now => {
      s.fit(); if (!s.W || !s.H) return;
      s.impl = impl(s); s.impl.init(); s.t0 = now; s.started = true;
      if (RM) s.drawStatic();
    };
    s.drawStatic = () => { s.x.clearRect(0, 0, s.W, s.H); s.impl.frame(s.impl.staticT ?? 60000, performance.now()); };
    scenes.push(s);
    return s;
  }

  const io = new IntersectionObserver(es => es.forEach(e => {
    const s = scenes.find(k => k.el === e.target);
    s.vis = e.isIntersecting;
    if (s.vis && !s.started) s.start(performance.now());
  }), { threshold: .12 });

  let lastW = innerWidth, rT;
  addEventListener('resize', () => {
    clearTimeout(rT);
    rT = setTimeout(() => {
      const wide = Math.abs(innerWidth - lastW) > 30; lastW = innerWidth;
      scenes.forEach(s => { if (!s.started) return; if (wide) s.start(performance.now()); else { s.fit(); if (RM) s.drawStatic(); } });
    }, 150);
  });
  addEventListener('themechange', () => { readK(); if (RM) scenes.forEach(s => s.started && s.drawStatic()); });

  function loop(now) {
    if (!RM) for (const s of scenes) {
      if (!s.vis || !s.started) continue;
      const r = s.cv.getBoundingClientRect();
      s.mx = px - r.left; s.my = py - r.top;
      s.x.clearRect(0, 0, s.W, s.H);
      s.impl.frame(now - s.t0, now);
    }
    requestAnimationFrame(loop);
  }

  /* =========================================================
     signal: hero. Dots settle from noise into clean curves;
     the cursor clears the remaining noise around it.
     ========================================================= */
  const signal = c => {
    let P;
    return {
      staticT: 9000,
      init() {
        const mobile = c.W < 860, x0 = mobile ? 0 : .3;
        const n = cl(Math.round(c.W * c.H / (mobile ? 210 : 115)), 900, 6800);
        P = Array.from({ length: n }, () => ({
          sx: c.W * (x0 + R() * (1.02 - x0)), sy: R() * c.H,
          tx: c.W * (x0 - .02 + R() * (1.04 - x0)), b: R() * 3 | 0,
          ox: gauss(), oy: gauss(), ph: R() * 6.283, d: R() * 900, k: 0,
        }));
        this.x0 = x0; this.mobile = mobile;
        // on small screens the bands live in the open space above the name
        const cp = document.querySelector('.hero-copy');
        this.top = mobile && cp ? Math.max(160, cp.getBoundingClientRect().top - c.cv.getBoundingClientRect().top) : c.H;
      },
      frame(t, now) {
        // adaptive quality: if frames are slow on this device, halve the dot count (at most twice)
        if (this.lt) { const dt = now - this.lt; this.slow = dt > 24 ? (this.slow || 0) + 1 : Math.max(0, (this.slow || 0) - 1); if (this.slow > 40 && P.length > 900 && (this.cuts || 0) < 2) { P = P.filter((_, i) => i % 2 === 0); this.slow = 0; this.cuts = (this.cuts || 0) + 1; } }
        this.lt = now;
        const x = c.x, { W, H } = c, rad = this.mobile ? 0 : 150;
        const B = this.mobile ? this.top : H, amp = B * (this.mobile ? .16 : .15), gap = B * (this.mobile ? .15 : .125), mid = B * (this.mobile ? .5 : .48);
        for (const q of P) {
          const p = eio((t - 150 - q.d) / 3000), f = q.tx / W;
          const ty = mid + Math.sin(f * Math.PI * 2.1 + q.b * 1.15 + t * .00017) * amp + (q.b - 1) * gap;
          const d = Math.hypot(q.tx - c.mx, ty - c.my);
          q.k += ((d < rad ? 1 - ease(d / rad) : 0) - q.k) * .09;
          const res = (1 - q.k) * (.85 + .35 * Math.sin(t * .0007 + q.ph)), j = (1 - p) * 16;
          const X = lerp(q.sx, q.tx, p) + q.ox * 6.5 * res * p + Math.sin(t * .0011 + q.ph) * j;
          const Y = lerp(q.sy, ty, p) + q.oy * 7.5 * res * p + Math.cos(t * .0009 + q.ph) * j;
          const edge = this.mobile ? .55 : cl((X - W * this.x0) / (W * .14), 0, 1);
          const hot = q.k > .12;
          x.globalAlpha = hot ? cl(.55 + q.k * .45, 0, 1) : (.22 + .55 * p) * edge;
          x.fillStyle = hot ? K.ac : (p > .95 && Math.abs(q.oy) < .3 ? K.ink : K.fa);
          const sz = 1.9 + q.k * 1.3;
          x.fillRect(X - sz / 2, Y - sz / 2, sz, sz);
        }
        x.globalAlpha = 1;
      },
    };
  };

  /* =========================================================
     tracks: CERN. Event display, clipped to the detector box.
     ========================================================= */
  const tracks = c => {
    let T, t0, ev, gh, kp;
    const st = [.03, .07, .11, .25, .29, .62, .7, .78, .86, .94];
    const make = t => {
      T = Array.from({ length: 24 }, (_, i) => {
        const q = R() < .5 ? -1 : 1;
        return { an: (R() - .5) * 1.0, k: q * .35 / (.3 + R() * 1.2), kind: i < 2 ? 'keep' : R() < .3 ? 'ghost' : 'other', del: R() * 600 };
      });
      t0 = t; ev++; gh += T.filter(r => r.kind === 'ghost').length; kp += 2;
    };
    return {
      staticT: 4200,
      init() { ev = 0; gh = 0; kp = 0; make(0); },
      frame(t) {
        const x = c.x, W = c.W;
        const top = 36, bot = c.H - 58, bx = 16, bw = W - 32;
        if (RM) t0 = 0;
        const tt = t - t0, vx = bx + 14, vy = (top + bot) / 2, sx = f => bx + 14 + f * (bw - 28);
        const m0 = sx(.36), m1 = sx(.53);
        // stations + magnet
        x.strokeStyle = K.st; x.lineWidth = 1;
        st.forEach(s => { const X = sx(s); x.beginPath(); x.moveTo(X, top); x.lineTo(X, bot); x.stroke(); });
        x.fillStyle = K.sf2; x.fillRect(m0, top + 4, m1 - m0, bot - top - 8);
        // labels, placed by priority, never overlapping
        x.font = `10.5px ${MONO}`;
        const want = [['Magnet', (m0 + m1) / 2, 'c'], ['SciFi', sx(.78), 'c'], ['VELO', sx(.07), 'c'], ['UT', sx(.27), 'c']];
        const placed = [];
        want.forEach(([s, X, al]) => {
          let label = s, w = x.measureText(label).width;
          if (bx + bw - 0 < X + w / 2 && al === 'c') X = bx + bw - w / 2;
          let l = al === 'l' ? X - 3 : X - w / 2;
          if (l + w > bx + bw) { label = s.split(' ')[0]; w = x.measureText(label).width; l = al === 'l' ? X - 3 : X - w / 2; }
          l = cl(l, bx, bx + bw - w);
          if (placed.some(([a, b]) => l < b + 14 && l + w > a - 14)) return;
          placed.push([l, l + w]); txt(x, label, l, 24, K.mu, 'left', 10.5);
          x.strokeStyle = K.st; x.beginPath(); x.moveTo(l + (al === 'l' ? 3 : w / 2), 29); x.lineTo(l + (al === 'l' ? 3 : w / 2), top); x.stroke();
        });
        // tracks, clipped to the detector area
        x.save(); x.beginPath(); x.rect(bx, top, bw, bot - top); x.clip();
        T.forEach(r => {
          const pr = ease((tt - r.del) / 1500); if (!pr) return;
          let a = 1;
          if (r.kind === 'ghost') a = tt > 2500 ? cl(1 - (tt - 2500) / 700, 0, 1) : 1;
          if (r.kind === 'other') a = tt > 2500 ? Math.max(.3, 1 - (tt - 2500) / 900) : 1;
          if (!a) return;
          x.globalAlpha = a; x.strokeStyle = r.kind === 'keep' ? K.ac : r.kind === 'ghost' ? K.red : K.fa; x.lineWidth = r.kind === 'keep' ? 2 : 1;
          x.setLineDash(r.kind === 'ghost' ? [4, 4] : []);
          x.beginPath(); x.moveTo(vx, vy);
          let Y = vy, X = vx; const sl = Math.tan(r.an) * .5, end = vx + (bx + bw - vx) * pr;
          for (let k = vx; k <= end; k += 5) { let s = sl; if (k > m0) s += r.k * cl((k - m0) / (m1 - m0), 0, 1); Y += s * 5; X = k; x.lineTo(X, Y); }
          x.stroke();
          if (r.kind === 'keep' && pr > .99) { x.fillStyle = K.ac; x.beginPath(); x.arc(X, Y, 3, 0, 7); x.fill(); }
        });
        x.restore(); x.globalAlpha = 1; x.setLineDash([]);
        x.fillStyle = K.ink; x.beginPath(); x.arc(vx, vy, 3.5, 0, 7); x.fill();
        if (tt > 5000 && !RM) make(t);
        // counters
        const y = c.H - 22, prog = Math.min(999, (tt / 5000 * 1000) | 0);
        x.strokeStyle = K.ln; x.beginPath(); x.moveTo(bx, c.H - 46); x.lineTo(bx + bw, c.H - 46); x.stroke();
        let X = bx; x.font = `11.5px ${MONO}`;
        [['collisions', ((ev - 1) * 1000 + prog).toLocaleString('en')], ['ghosts dropped', (gh * 41).toLocaleString('en')], ['kept', String(kp)]].forEach(([l, v], i) => {
          const need = x.measureText(l + ' ' + v).width;
          if (X + need > bx + bw) return;
          txt(x, l, X, y, K.mu, 'left', 11.5); X += x.measureText(l).width + 8;
          txt(x, v, X, y, i === 2 ? K.ac : K.ink, 'left', 11.5); X += x.measureText(v).width + 22;
        });
        const note = '30 million collisions a second', nw = x.measureText(note).width;
        if (X + nw + 8 < bx + bw) txt(x, note, bx + bw, y, K.mu, 'right', 11.5);
      },
    };
  };

  /* =========================================================
     llm: Huawei. Candidates + probabilities (fixed, centred
     panel) → word drops in → attention arcs to earlier words.
     ========================================================= */
  const llm = c => {
    const S = 'Not all those who wander are lost .'.split(' ');
    const ALT = { 1: ['some', 'many'], 2: ['the', 'of'], 3: ['that', 'ones'], 4: ['roam', 'drift'], 5: ['get', 'feel'], 6: ['astray', 'gone'], 7: ['!', '…'] };
    const FOC = { 2: [1], 3: [2], 4: [3, 2], 5: [4, 2], 6: [5, 4], 7: [6, 0] };
    const PR = S.map((_, i) => { const a = .46 + ((i * 37) % 32) / 100, b = (1 - a) * .62; return [a, b, 1 - a - b]; });
    const FIRST = 1, PER = 1700;
    let lay;
    return {
      staticT: 1e9,
      init() {
        const x = c.x, maxW = c.W - 48;
        let fs = c.W < 520 ? 15 : 18;
        x.font = `${fs}px ${SANS}`;
        const sp = fs * .42, ws = S.map(s => x.measureText(s).width);
        // wrap into lines
        const lines = [[]]; let lw = 0;
        S.forEach((s, i) => { const w = ws[i] + (lines.at(-1).length ? sp : 0); if (lw + w > maxW && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push(i); lw += ws[i] + (lines.at(-1).length > 1 ? sp : 0); });
        const lh = fs * 2.9, blockH = lines.length * lh, top = Math.max(fs * 3.2, (c.H * .5 - blockH) / 2 + fs * 2.6);
        const pos = [];
        lines.forEach((ln, li) => {
          const w = ln.reduce((a, i, k) => a + ws[i] + (k ? sp : 0), 0); let X = (c.W - w) / 2;
          ln.forEach(i => { pos[i] = { x: X, y: top + li * lh, w: ws[i] }; X += ws[i] + sp; });
        });
        lay = { fs, pos, panelY: top + (lines.length - 1) * lh + fs * 1.6 };
      },
      frame(t) {
        const x = c.x, { W, H } = c, { fs, pos, panelY } = lay;
        const n = S.length - FIRST, cyc = n * PER + 2600;
        const T = RM ? cyc - 1 : t % cyc, i = Math.min(S.length - 1, FIRST + Math.floor(T / PER)), u = (T % PER) / PER, done = T >= n * PER;
        const shown = done ? S.length : i + (u > .3 ? 1 : 0);
        // attention arcs
        if (!done && u > .4) {
          const a = ease((u - .4) / .1) * (1 - ease((u - .82) / .12)), f = FOC[i] || [i - 1], P = pos[i];
          for (let j = 0; j < i; j++) {
            const w = f.includes(j) ? (f[0] === j ? 1 : .6) : .22, Q = pos[j];
            const A = P.x + P.w / 2, B = Q.x + Q.w / 2, ya = P.y - fs - 2, yb = Q.y - fs - 2;
            const h = Math.min(fs * 3, Math.abs(A - B) * .4 + 14 + Math.abs(ya - yb) * .3), top = Math.min(ya, yb) - h;
            x.strokeStyle = w === 1 ? K.ac : K.mu; x.globalAlpha = (w === 1 ? 1 : w + .15) * a; x.lineWidth = .7 + w * 1.7;
            x.beginPath(); x.moveTo(A, ya); x.bezierCurveTo(A, top, B, top, B, yb); x.stroke();
          }
          x.globalAlpha = 1; x.lineWidth = 1;
        }
        // sentence
        for (let k = 0; k < shown; k++) {
          const nw = k === i && !done, a = nw ? ease((u - .3) / .08) : 1, P = pos[k];
          x.globalAlpha = a; txt(x, S[k], P.x, P.y + (1 - a) * 8, nw && u < .96 ? K.ac : K.ink, 'left', fs, SANS, nw ? '500' : '');
        }
        x.globalAlpha = 1;
        // underscore cursor at the next slot
        if (!done) {
          const nx = shown < S.length ? pos[shown] : null;
          if (nx) { x.fillStyle = K.ac; x.globalAlpha = Math.floor(t / 530) % 2 ? 1 : .15; x.fillRect(nx.x, nx.y + 4, fs * .5, 2); x.globalAlpha = 1; }
        }
        // candidate panel: fixed, centred under the sentence
        if (!done) {
          const C = [S[i], ...(ALT[i] || ['…', '…'])], pr = PR[i];
          const pw = Math.min(340, W - 40), px0 = (W - pw) / 2, rowH = 26, py0 = Math.min(panelY, H - rowH * 3 - 18);
          const ap = ease(u / .06) * (1 - ease((u - .94) / .06));
          x.globalAlpha = ap;
          rr(x, px0 - 14, py0 - 12, pw + 28, rowH * 3 + 18, 12); x.fillStyle = K.bg; x.fill(); x.strokeStyle = K.ln; x.stroke();
          const lw = Math.min(90, pw * .3), bw = pw - lw - 44;
          C.forEach((w, m) => {
            const y = py0 + m * rowH, g = ease(u / .22) * pr[m];
            txt(x, w, px0, y + 14, m === 0 ? K.ink : K.mu, 'left', 13, SANS, m === 0 ? '500' : '');
            rr(x, px0 + lw, y + 6, bw, 8, 4); x.fillStyle = K.sf; x.fill();
            rr(x, px0 + lw, y + 6, Math.max(1, bw * g), 8, 4); x.fillStyle = m === 0 ? K.ac : K.st; x.fill();
            txt(x, Math.round(g * 100) + '%', px0 + pw, y + 14, K.mu, 'right', 10.5);
          });
          x.globalAlpha = 1;
        }
      },
    };
  };

  /* =========================================================
     network: HSBC. Transactions across accounts; the model
     raises alerts, then a pattern is singled out. No text.
     ========================================================= */
  const network = c => {
    let N, E, P, F, last, lastF, grp, hub, NH;
    const ctrl = (a, b, k) => [(a.x + b.x) / 2 - (b.y - a.y) * k, (a.y + b.y) / 2 + (b.x - a.x) * k];
    const at = (a, b, k, u) => { const [q, w] = ctrl(a, b, k); return [(1 - u) ** 2 * a.x + 2 * (1 - u) * u * q + u * u * b.x, (1 - u) ** 2 * a.y + 2 * (1 - u) * u * w + u * u * b.y]; };
    const has = (i, j) => E.some(e => (e[0] === i && e[1] === j) || (e[0] === j && e[1] === i));
    return {
      staticT: 6200,
      init() {
        const { W } = c; NH = c.H - 76;
        const H = NH, sp = W < 480 ? 30 : 34, rh = sp * .866, m = 18;
        // regular hexagonal lattice with a little jitter
        const cols = Math.floor((W - 2 * m) / sp), rows = Math.floor((H - 2 * m) / rh);
        const ox = (W - (cols - .5) * sp) / 2, oy = (H - (rows - 1) * rh) / 2;
        N = []; const id = {};
        for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
          id[r + ',' + q] = N.length;
          N.push({ x: ox + q * sp + (r % 2) * sp / 2 + (R() - .5) * 3, y: oy + r * rh + (R() - .5) * 3, lit: 0, r, q });
        }
        E = [];
        N.forEach((a, i) => {
          const odd = a.r % 2, nb = [[0, 1], [1, odd ? 0 : -1], [1, odd ? 1 : 0]];
          nb.forEach(([dr, dq]) => { const j = id[(a.r + dr) + ',' + (a.q + dq)]; if (j !== undefined && R() < .62) E.push([i, j, (R() - .5) * .18]); });
        });
        const cr = Math.round(rows / 2), cq = Math.round(cols * .62);
        hub = id[cr + ',' + cq] ?? 0;
        const h = N[hub];
        grp = N.map((b, j) => [Math.hypot(h.x - b.x, h.y - b.y), j]).filter(v => v[1] !== hub).sort((p, q) => p[0] - q[0]).slice(0, 6).map(v => v[1]);
        grp.forEach(j => { if (!has(hub, j)) E.push([j, hub, 0]); });
        P = []; F = []; last = 0; lastF = 0;
      },
      frame(t, now) {
        const x = c.x, { W } = c, H = NH, PER = 10000, T = RM ? 6200 : t % PER;
        // phases: 0 monitor · 1 scan · 2 alerts · 3 pattern · 4 settle
        const ph = T < 1200 ? 0 : T < 3000 ? 1 : T < 4600 ? 2 : T < 9000 ? 3 : 4;
        const pin = ph === 3 ? ease((T - 4600) / 600) : ph === 4 ? 1 - ease((T - 9000) / 800) : 0;
        const sxp = ph === 1 ? lerp(-60, W + 20, eio((T - 1200) / 1800)) : -1e4;
        const inG = (i, j) => (i === hub && grp.includes(j)) || (j === hub && grp.includes(i));
        // scan band
        if (ph === 1) {
          const g = x.createLinearGradient(sxp - 90, 0, sxp, 0);
          g.addColorStop(0, 'transparent'); g.addColorStop(1, K.ac + '1f');
          x.fillStyle = g; x.fillRect(sxp - 90, 0, 90, H);
          x.strokeStyle = K.ac; x.globalAlpha = .55; x.beginPath(); x.moveTo(sxp, 8); x.lineTo(sxp, H - 8); x.stroke(); x.globalAlpha = 1;
        }
        // edges
        x.lineWidth = 1;
        E.forEach(([a, b, k]) => {
          const A = N[a], B = N[b], [q, w] = ctrl(A, B, k), g = inG(a, b) ? pin : 0;
          x.strokeStyle = K.st; x.globalAlpha = .7; x.beginPath(); x.moveTo(A.x, A.y); x.quadraticCurveTo(q, w, B.x, B.y); x.stroke(); x.globalAlpha = 1;
          if (g) { x.strokeStyle = K.red; x.globalAlpha = g; x.lineWidth = 1.6; x.setLineDash([5, 5]); x.lineDashOffset = -t * .03; x.stroke(); x.setLineDash([]); x.lineWidth = 1; x.globalAlpha = 1; }
        });
        // packets
        if (!RM && now - last > 60) {
          last = now;
          for (let k = 0; k < 3; k++) P.push({ e: E[R() * E.length | 0], u: 0, d: R() < .5, al: ph === 2 && R() < .2 });
          if (ph === 3 && R() < .5) { const j = grp[R() * grp.length | 0], f = E.find(e => (e[0] === j && e[1] === hub) || (e[1] === j && e[0] === hub)); if (f) P.push({ e: f, u: 0, d: f[0] === hub, r: 1 }); }
        }
        if (RM) for (let k = 0; k < 40; k++) P.push({ e: E[R() * E.length | 0], u: R(), d: R() < .5, al: R() < .1 });
        P.forEach(p => {
          if (!RM) p.u += p.r ? .02 : .015;
          const [i, j, k] = p.e, A = N[i], B = N[j], [X, Y] = p.d ? at(B, A, -k, p.u) : at(A, B, k, p.u);
          x.globalAlpha = Math.sin(p.u * Math.PI); x.fillStyle = p.r ? K.red : p.al ? K.amb : K.fa;
          x.beginPath(); x.arc(X, Y, p.r || p.al ? 2.8 : 1.7, 0, 7); x.fill();
        });
        x.globalAlpha = 1; P = RM ? [] : P.filter(p => p.u < 1);
        // nodes (light up as the scan passes)
        N.forEach((q, i) => {
          if (Math.abs(q.x - sxp) < 24) q.lit = 1; else q.lit *= .95;
          const g = (i === hub || grp.includes(i)) ? pin : 0;
          x.fillStyle = K.sf; x.strokeStyle = g > .5 ? K.red : q.lit > .2 ? K.ac : K.mu; x.lineWidth = 1 + g * .6 + q.lit * .4;
          x.beginPath(); x.arc(q.x, q.y, 2.8 + g * (i === hub ? 3.4 : 1.8) + q.lit * 1.2, 0, 7); x.fill(); x.stroke();
        });
        x.lineWidth = 1;
        if (pin > 0) {
          const h = N[hub], r = Math.max(...grp.map(j => Math.hypot(N[j].x - h.x, N[j].y - h.y))) + 18;
          x.strokeStyle = K.red; x.globalAlpha = pin * (.28 + .18 * Math.sin(t * .005));
          x.setLineDash([3, 6]); x.beginPath(); x.arc(h.x, h.y, r, 0, 7); x.stroke(); x.setLineDash([]);
          x.globalAlpha = pin * .06; x.fillStyle = K.red; x.fill(); x.globalAlpha = 1;
        }
        // horizontal funnel strip: transactions → alerts → confirmed
        const y0 = c.H - 76, mid = y0 + 30, g1 = W * .36, g2 = W * .7;
        x.strokeStyle = K.ln; x.beginPath(); x.moveTo(0, y0); x.lineTo(W, y0); x.stroke();
        x.fillStyle = K.sf2; x.beginPath(); x.moveTo(16, mid - 14); x.lineTo(g1, mid - 14); x.lineTo(g1, mid - 7); x.lineTo(g2, mid - 7); x.lineTo(g2, mid - 3); x.lineTo(W - 16, mid - 3); x.lineTo(W - 16, mid + 3); x.lineTo(g2, mid + 3); x.lineTo(g2, mid + 7); x.lineTo(g1, mid + 7); x.lineTo(g1, mid + 14); x.lineTo(16, mid + 14); x.closePath(); x.fill();
        [g1, g2].forEach(g => { x.strokeStyle = K.mu; x.beginPath(); x.moveTo(g, mid - 15); x.lineTo(g, mid + 15); x.stroke(); });
        if (!RM && now - lastF > 22) {
          lastF = now; const s = R();
          F.push({ x: 16, y: (R() - .5) * 22, al: s < .1, cf: s < .03, st: 0, a: 1 });
        }
        F.forEach(f => {
          if (f.st === 0) { f.x += 2.2; if (f.x > g1) f.st = f.al ? 1 : 9; }
          else if (f.st === 1) { f.x += 2; f.y *= .9; if (f.x > g2) f.st = f.cf ? 2 : 9; }
          else if (f.st === 2) { f.x += 1.8; f.y *= .85; }
          else { f.x += .6; f.y += f.y > 0 ? .5 : -.5; f.a -= .05; }
          x.globalAlpha = cl(f.a, 0, 1); x.fillStyle = f.st === 2 ? K.red : f.st === 1 ? K.amb : K.fa;
          x.beginPath(); x.arc(f.x, mid + f.y, f.st === 2 ? 2.6 : f.st === 1 ? 2.2 : 1.5, 0, 7); x.fill();
        });
        x.globalAlpha = 1; F = F.filter(f => f.a > 0 && f.x < W - 16);
        if (W > 380) {
          x.font = `10.5px ${MONO}`;
          [['transactions', 16, 'left'], ['flagged', (g1 + g2) / 2, 'center'], ['escalated', W - 16, 'right']].forEach(([s, X, al]) => txt(x, s, X, mid + 30, K.mu, al, 10.5));
        }
      },
    };
  };

  /* ---------- mount ---------- */
  const REG = { signal, tracks, llm, network };
  const boot = () => {
    document.querySelectorAll('[data-anim]').forEach(el => { const f = REG[el.dataset.anim]; if (f) { Scene(el, f); io.observe(el); } });
    requestAnimationFrame(loop);
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(boot); else boot();
})();
