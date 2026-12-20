/* Shared behaviour for every page of the portfolio. */
{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Toast */
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);
  let toastTimer;
  const say = (msg) => {
    toast.textContent = msg;
    toast.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('on'), 2200);
  };
  window.portfolioToast = say;

  /* Mobile menu */
  const nav = document.querySelector('.nav');
  const menuBtn = document.querySelector('.menu-btn');
  if (nav && menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close' : 'Menu';
    });
  }

  /* Projects dropdown (desktop); on small screens the list sits inside the mobile menu */
  const dropBtn = document.querySelector('.drop-btn');
  if (nav && dropBtn) {
    const drop = document.getElementById(dropBtn.getAttribute('aria-controls'));
    if (drop && drop.querySelector('[aria-current=page]')) dropBtn.classList.add('cur');
    const setDrop = (open) => { nav.classList.toggle('drop-open', open); dropBtn.setAttribute('aria-expanded', String(open)); };
    dropBtn.addEventListener('click', (e) => { e.stopPropagation(); setDrop(!nav.classList.contains('drop-open')); });
    document.addEventListener('click', (e) => { if (!nav.contains(e.target)) setDrop(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('drop-open')) { setDrop(false); dropBtn.focus(); } });
    if (drop) drop.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) setDrop(false); });
  }

  /* Videos play only while on screen, and never under reduced motion */
  const vids = [...document.querySelectorAll('video[data-auto]')];
  if (!reduce && 'IntersectionObserver' in window) {
    const vidObserver = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting && !v.dataset.hold) { v.play().catch(() => {}); }
        else { v.pause(); }
      }
    }, { threshold: 0.2 });
    vids.forEach((v) => vidObserver.observe(v));
  }

  /* Tabs (keyboard: arrows, Home, End) */
  document.querySelectorAll('[role=tablist]').forEach((list) => {
    const tabs = [...list.querySelectorAll('[role=tab]')];
    const pick = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) {
          panel.hidden = !on;
          panel.querySelectorAll('video').forEach((v) => { if (on && !reduce) v.play().catch(() => {}); else v.pause(); });
        }
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(t));
      t.addEventListener('keydown', (ev) => {
        let n = null;
        if (ev.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (ev.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (ev.key === 'Home') n = tabs[0];
        if (ev.key === 'End') n = tabs[tabs.length - 1];
        if (n) { ev.preventDefault(); pick(n, true); }
      });
    });
  });

  /* Copy buttons */
  document.querySelectorAll('[data-copy]').forEach((b) => {
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); say('Copied: ' + b.dataset.copy); }
      catch (err) { say(b.dataset.copy); }
    });
  });

  /* Play buttons without a link yet (paste the itch.io link into href to turn them on) */
  document.querySelectorAll('a[data-play]').forEach((a) => {
    const href = (a.getAttribute('href') || '').trim();
    if (!href || href === '#') {
      a.classList.remove('solid');
      a.classList.add('soon');
      a.querySelector('.label').textContent = a.dataset.soon || 'Coming soon';
      a.setAttribute('aria-disabled', 'true');
      a.addEventListener('click', (ev) => { ev.preventDefault(); say('The playable build is on its way.'); });
    }
  });

  /* Screenshots not added yet: show a clear placeholder instead of a broken image */
  const swapMissing = (img) => {
    const box = document.createElement('div');
    box.className = 'missing';
    box.textContent = img.dataset.missing;
    img.replaceWith(box);
  };
  document.querySelectorAll('img[data-missing]').forEach((img) => {
    if (img.complete && img.naturalWidth === 0) swapMissing(img);
    else img.addEventListener('error', () => swapMissing(img), { once: true });
  });

  /* Headline typewriter (one moment, home page only) */
  const typed = document.querySelector('[data-type]');
  if (typed && !reduce) {
    const text = typed.textContent;
    typed.setAttribute('aria-label', text);
    typed.textContent = '';
    const frag = document.createDocumentFragment();
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch;
      s.setAttribute('aria-hidden', 'true');
      s.style.animation = `typein .01s ${(i * 0.018).toFixed(3)}s both`;
      frag.appendChild(s);
    });
    typed.appendChild(frag);
  }

  /* Footer year */
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
}

// External links (YouTube, itch.io, LinkedIn...) open in a new tab so visitors keep their place in the portfolio
document.querySelectorAll('a[href^="http"]').forEach((a) => {
  if (a.host !== location.host) { a.target = '_blank'; a.rel = 'noopener'; }
});
