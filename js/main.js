/* Sabin Hashmi · site behaviour. No dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const RM = root.classList.contains('rm');
  const mailLink = $('#email');
  const ADDRESS = mailLink ? mailLink.textContent.trim() : '';
  const CV = 'assets/docs/sabin-hashmi-cv.pdf';
  const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const go = sel => { const el = typeof sel === 'string' ? $(sel) : sel; el?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); };

  /* ---------- shortcut labels follow the platform ---------- */
  $$('[data-mod]').forEach(k => { k.textContent = MAC ? '⌘K' : 'Ctrl K'; });

  /* ---------- theme: stored choice, else the system setting ---------- */
  const meta = $('meta[name=theme-color]');
  const syncTheme = () => {
    const light = root.dataset.theme === 'light';
    $$('[data-theme-toggle]').forEach(b => b.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme'));
    if (meta) meta.content = light ? '#fbfcfc' : '#0a0f15';
  };
  const setTheme = (t, save = true) => {
    root.dataset.theme = t;
    if (save) store.set('theme', t);
    syncTheme();
    dispatchEvent(new Event('themechange'));
  };
  const toggleTheme = () => setTheme(root.dataset.theme === 'light' ? 'dark' : 'light');
  $$('[data-theme-toggle]').forEach(b => b.addEventListener('click', toggleTheme));
  matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', e => { if (!store.get('theme')) setTheme(e.matches ? 'light' : 'dark', false); });
  syncTheme();

  /* ---------- toast + copy the address (falls back to selecting it) ---------- */
  const toastEl = $('#toast');
  let toastT;
  const toast = m => {
    if (!toastEl) return;
    toastEl.textContent = m; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };
  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(ADDRESS);
      toast('Email copied: ' + ADDRESS);
    } catch {
      if (mailLink) { go(mailLink); const r = document.createRange(); r.selectNodeContents(mailLink); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      toast("Couldn't copy. The address is selected, press " + (MAC ? '⌘C' : 'Ctrl C') + '.');
    }
  };
  $$('[data-copy]').forEach(b => b.addEventListener('click', copyAddress));

  /* ---------- top bar: highlight the current section ---------- */
  const secs = ['#work', '#research', '#about', '#contact'].map(s => $(s)).filter(Boolean);
  const navLinks = $$('.beam a, .panel a[href^="#"]');
  let cur = null;
  function onScroll() {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const line = innerHeight * .38;
    let act = null;
    for (const s of secs) if (s.getBoundingClientRect().top <= line) act = s;
    if (scrollY >= max - 4) act = secs.at(-1);
    if (act !== cur) {
      cur = act;
      navLinks.forEach(a => { if (act && a.getAttribute('href') === '#' + act.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- mobile menu: inert when closed, focus in, Esc out ---------- */
  const panel = $('#panel'), menu = $('#menu');
  const menuIcon = menu?.querySelector('use');
  const setMenu = (open, restore = true) => {
    if (!panel || !menu) return;
    panel.classList.toggle('open', open);
    panel.inert = !open;
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuIcon?.setAttribute('href', open ? '#i-close' : '#i-menu');
    if (open) panel.querySelector('a')?.focus();
    else if (restore) menu.focus();
  };
  menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  panel?.addEventListener('click', e => { if (e.target.closest('a,button')) setMenu(false, false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && panel?.classList.contains('open')) { e.preventDefault(); setMenu(false); } });
  document.addEventListener('click', e => { if (panel?.classList.contains('open') && !panel.contains(e.target) && !menu.contains(e.target)) setMenu(false, false); });
  matchMedia('(min-width: 861px)').addEventListener?.('change', e => { if (e.matches) setMenu(false, false); });

  /* ---------- local time in the footer ---------- */
  const clock = $('#clock');
  const tick = () => {
    if (clock) clock.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Warsaw' }).format(new Date()) + ' in Kraków, Poland';
  };
  tick(); setInterval(tick, 30000);

  /* ---------- certificate: the prize row opens it in a dialog (falls back to the PDF) ---------- */
  const certDlg = $('#cert');
  $('#cert-open')?.addEventListener('click', e => {
    if (!certDlg?.showModal) return;
    e.preventDefault();
    certDlg.showModal();
  });

  /* ---------- search palette: an ARIA combobox built from the page itself ---------- */
  const pal = $('#pal'), inp = $('#pal-in'), list = $('#pal-list'), help = $('#help');
  const ext = href => () => open(href, '_blank', 'noopener');
  const cmds = [
    ...secs.map(s => ({ label: 'Go to ' + $('h2', s).textContent.replace(/\.$/, ''), hint: 'section', run: () => go(s) })),
    ...$$('.role').map(r => ({ label: $('h3', r).textContent, hint: 'work', run: () => go(r) })),
    { label: 'Education', hint: 'about', run: () => go('.cols') },
    ...$$('.bib a').map(a => ({ label: $('.ti', a).textContent, hint: $('.t', a).textContent, run: () => a.id === 'cert-open' && certDlg?.showModal ? certDlg.showModal() : ext(a.href)() })),
    ...$$('ul.links a').filter(a => !a.hasAttribute('download')).map(a => ({ label: 'Open ' + $('b', a).textContent, hint: 'profile', run: ext(a.href) })),
    { label: 'Copy email', hint: ADDRESS, run: copyAddress },
    { label: 'Download CV', hint: 'pdf', run: () => { const a = document.createElement('a'); a.href = CV; a.download = ''; a.click(); } },
    { label: 'Switch theme', hint: 'light / dark', run: toggleTheme },
    { label: 'Keyboard shortcuts', hint: 'help', run: () => help?.showModal() },
  ];
  let sel = 0, shown = cmds, lastFocus = null;
  const main = $('main'), nav = $('.nav');
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const draw = () => {
    if (!shown.length) {
      list.innerHTML = `<li class="empty" role="presentation">No matches. Try “work”, “thesis”, “email” or “cv”.</li>`;
      inp.removeAttribute('aria-activedescendant');
      return;
    }
    list.innerHTML = shown.map((c, i) => `<li role="option" id="opt-${i}" aria-selected="${i === sel}" data-i="${i}"><span>${esc(c.label)}</span><small>${esc(c.hint)}</small></li>`).join('');
    inp.setAttribute('aria-activedescendant', 'opt-' + sel);
    $('#opt-' + sel)?.scrollIntoView({ block: 'nearest' });
  };
  const openPal = () => {
    if (!pal || !pal.hidden) return;
    lastFocus = document.activeElement;
    pal.hidden = false; main.inert = true; nav.inert = true;
    inp.value = ''; shown = cmds; sel = 0; draw(); inp.focus();
  };
  const closePal = (restore = true) => {
    if (!pal || pal.hidden) return;
    pal.hidden = true; main.inert = false; nav.inert = false;
    if (restore && lastFocus?.focus) lastFocus.focus();
  };
  const run = i => { const c = shown[i]; if (!c) return; closePal(false); c.run(); };
  inp?.addEventListener('input', () => {
    const q = inp.value.trim().toLowerCase();
    shown = q ? cmds.filter(c => (c.label + ' ' + c.hint).toLowerCase().includes(q)) : cmds;
    sel = 0; draw();
  });
  list?.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (li) run(+li.dataset.i); });
  pal?.addEventListener('click', e => { if (e.target === pal) closePal(); });
  pal?.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closePal(); }
    else if (e.key === 'ArrowDown' && shown.length) { sel = (sel + 1) % shown.length; draw(); e.preventDefault(); }
    else if (e.key === 'ArrowUp' && shown.length) { sel = (sel - 1 + shown.length) % shown.length; draw(); e.preventDefault(); }
    else if (e.key === 'Enter') { e.preventDefault(); run(sel); }
    else if (e.key === 'Tab') e.preventDefault(); // focus stays in the dialog
  });
  $$('[data-cmd]').forEach(b => b.addEventListener('click', openPal));

  /* ---------- keyboard shortcuts (single keys can be switched off) ---------- */
  const keysBox = $('#keys-on');
  let keysOn = store.get('keys') !== 'off';
  if (keysBox) { keysBox.checked = keysOn; keysBox.addEventListener('change', () => { keysOn = keysBox.checked; store.set('keys', keysOn ? 'on' : 'off'); toast(keysOn ? 'Single-key shortcuts on' : 'Single-key shortcuts off'); }); }
  const stops = () => [$('#top'), ...secs];
  const idx = () => { let k = 0; stops().forEach((s, i) => { if (s.getBoundingClientRect().top <= innerHeight * .4) k = i; }); return k; };
  addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); return; }
    if (!keysOn || !pal.hidden || document.querySelector('dialog[open]')) return;
    const t = e.target;
    if (/input|select|textarea/i.test(t.tagName) || t.isContentEditable || e.metaKey || e.ctrlKey || e.altKey) return;
    const s = stops();
    if (e.key === '/') { e.preventDefault(); openPal(); }
    else if (e.key === 'j') go(s[Math.min(s.length - 1, idx() + 1)]);
    else if (e.key === 'k') go(s[Math.max(0, idx() - 1)]);
    else if (e.key === 't') toggleTheme();
    else if (e.key === 'e') copyAddress();
    else if (e.key === '?') help?.showModal();
  });
})();
