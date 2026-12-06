/* Sabin Hashmi · v2 site behaviour. No dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const EMAIL = 'sabinhashmi@gmail.com';
  const CV = $('a[download]')?.getAttribute('href') || '';
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- theme: light by default, choice remembered ---------- */
  const toggleTheme = () => {
    const dark = root.dataset.theme !== 'dark';
    if (dark) root.dataset.theme = 'dark'; else delete root.dataset.theme;
    localStorage.setItem('theme', dark ? 'dark' : 'light');
    dispatchEvent(new Event('themechange'));
  };
  $$('[data-theme-toggle]').forEach(b => b.addEventListener('click', toggleTheme));

  /* ---------- toast + copy email ---------- */
  const toastEl = $('#toast');
  let toastT;
  const toast = m => {
    if (!toastEl) return;
    toastEl.textContent = m; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 1800);
  };
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast('✓ email copied'); }
    catch { location.href = 'mailto:' + EMAIL; }
  };
  $$('[data-copy]').forEach(b => b.addEventListener('click', copyEmail));

  /* ---------- hero type-in: once per visit, later loads show it at once ---------- */
  const hero = $('.hero');
  (async () => {
    if (!hero || RM) return;
    const types = $$('.hero .type'), seq = $$('.hero .seq');
    if (sessionStorage.getItem('typed')) {
      hero.classList.add('go');
      seq.forEach(e => e.classList.add('in'));
      return;
    }
    sessionStorage.setItem('typed', '1');
    types.forEach(t => { t.dataset.full = t.textContent; t.textContent = ''; });
    hero.classList.add('go');
    await sleep(350);
    for (const [i, t] of types.entries()) {
      for (const ch of t.dataset.full) { t.textContent += ch; await sleep((i ? 52 : 80) + Math.random() * 30); }
      await sleep(i ? 140 : 320);
    }
    seq.forEach((e, i) => setTimeout(() => e.classList.add('in'), i * 120));
    setTimeout(() => $$('[data-count]').forEach(countUp), 500);
  })();
  function countUp(el) {
    const to = +el.dataset.count, t0 = performance.now(), d = 1300;
    const f = n => {
      const p = Math.min(1, (n - t0) / d);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach(el => io.observe(el));

  /* ---------- explorer: active file, reading progress, breadcrumb ---------- */
  const links = $$('.tree a[href^="#"]');
  const targets = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const crumbF = $('#crumb-file');
  let curId = '';
  function onScroll() {
    const mid = innerHeight * .35;
    let act = targets[0];
    for (const t of targets) if (t.getBoundingClientRect().top <= mid) act = t;
    links.forEach(a => {
      const t = $(a.getAttribute('href'));
      a.classList.toggle('on', t === act);
      if (t && t === act) {
        const r = t.getBoundingClientRect();
        a.style.setProperty('--p', Math.max(0, Math.min(1, (mid - r.top) / r.height)).toFixed(3));
      }
    });
    root.style.setProperty('--sp', (scrollY / Math.max(1, document.body.scrollHeight - innerHeight)).toFixed(4));
    if (act && act.id !== curId && crumbF) {
      curId = act.id;
      const a = links.find(l => l.getAttribute('href') === '#' + act.id);
      crumbF.classList.add('swap');
      setTimeout(() => {
        crumbF.textContent = a?.dataset.file || '';
        crumbF.classList.remove('swap');
      }, 160);
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- mobile drawer ---------- */
  const side = $('#side'), scrim = $('#scrim'), menu = $('#menu');
  const drawer = o => {
    side?.classList.toggle('open', o); scrim?.classList.toggle('open', o);
    menu?.setAttribute('aria-expanded', String(o));
  };
  menu?.addEventListener('click', () => drawer(!side.classList.contains('open')));
  scrim?.addEventListener('click', () => drawer(false));
  $$('.side a').forEach(a => a.addEventListener('click', () => drawer(false)));

  /* ---------- clock ---------- */
  const clock = $('#clock');
  const tick = () => {
    if (clock) clock.textContent = `It's ${new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Warsaw' }).format(new Date())} here in Kraków`;
  };
  tick(); setInterval(tick, 30000);

  /* ---------- certificate: the prize row opens it in a dialog (falls back to the PDF link) ---------- */
  const certDlg = $('#cert');
  $('#cert-open')?.addEventListener('click', e => {
    if (!certDlg?.showModal) return;
    e.preventDefault();
    certDlg.showModal();
  });

  /* ---------- command palette + shortcuts ---------- */
  const pal = $('#pal'), inp = $('#pal-in'), list = $('#pal-list'), help = $('#help');
  const go = id => $(id)?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  const cmds = [
    ['Go to work', '#work', () => go('#work')],
    ['Go to research', '#research', () => go('#research')],
    ['Go to about', '#about', () => go('#about')],
    ['Go to contact', '#contact', () => go('#contact')],
    ['Copy email', 'e', copyEmail],
    ['Download CV', 'pdf', () => { const a = document.createElement('a'); a.href = CV; a.download = ''; a.click(); }],
    ['Toggle theme', 't', toggleTheme],
    ['Open LinkedIn', '↗', () => open('https://linkedin.com/in/sabinhashmi', '_blank', 'noopener')],
    ['Open Google Scholar', '↗', () => open('https://scholar.google.com/citations?hl=en&user=v4P5j8gAAAAJ', '_blank', 'noopener')],
  ];
  let sel = 0, shown = cmds;
  const draw = () => {
    list.innerHTML = shown.map((c, i) => `<li role="option" aria-selected="${i === sel}" data-i="${i}"><span>${c[0]}</span><span>${c[1]}</span></li>`).join('');
  };
  const openPal = () => { if (!pal) return; pal.hidden = false; inp.value = ''; shown = cmds; sel = 0; draw(); inp.focus(); };
  const closePal = () => { if (pal) pal.hidden = true; };
  inp?.addEventListener('input', () => { const q = inp.value.toLowerCase(); shown = cmds.filter(c => c[0].toLowerCase().includes(q)); sel = 0; draw(); });
  list?.addEventListener('click', e => { const li = e.target.closest('li'); if (li) { closePal(); shown[+li.dataset.i][2](); } });
  pal?.addEventListener('click', e => { if (e.target === pal) closePal(); });
  $$('[data-cmd]').forEach(b => b.addEventListener('click', openPal));
  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); return; }
    if (pal && !pal.hidden) {
      if (e.key === 'Escape') closePal();
      else if (e.key === 'ArrowDown') { sel = (sel + 1) % shown.length; draw(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { sel = (sel - 1 + shown.length) % shown.length; draw(); e.preventDefault(); }
      else if (e.key === 'Enter' && shown[sel]) { closePal(); shown[sel][2](); }
      return;
    }
    if (/input|select|textarea/i.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    const secs = $$('.hero,.sec');
    const idx = () => { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= innerHeight * .4) k = i; }); return k; };
    if (e.key === '/') { e.preventDefault(); openPal(); }
    else if (e.key === 'j') secs[Math.min(secs.length - 1, idx() + 1)].scrollIntoView({ behavior: 'smooth' });
    else if (e.key === 'k') secs[Math.max(0, idx() - 1)].scrollIntoView({ behavior: 'smooth' });
    else if (e.key === 't') toggleTheme();
    else if (e.key === 'e') copyEmail();
    else if (e.key === '?') help?.open ? help.close() : help?.showModal();
  });
})();
