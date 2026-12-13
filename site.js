// Limitless launch page: scroll progress, active nav, the loop stepper, the difficulty rule simulator,
// card spotlight, copy button, reveal on scroll. No dependencies, no network calls, no tracking.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // scroll progress + active nav
  const bar = $('.progress i');
  const links = $$('.top nav a[href^="#"]');
  const secs = links.map((a) => $(a.getAttribute('href')));
  const onScroll = () => {
    const h = document.documentElement;
    if (bar) bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`;
    let cur = -1;
    secs.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === cur));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // the loop: five nodes on the ring, a comet that travels to the chosen step
  const svg = $('#loopsvg'); const lit = $('#looplit'); const comet = $('#comet');
  if (svg) {
  const R = 200, C = 2 * Math.PI * R;
  const pos = (k) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; return [260 + R * Math.cos(a), 260 + R * Math.sin(a)]; };
  const NS = 'http://www.w3.org/2000/svg';
  const nodes = [0, 1, 2, 3, 4].map((k) => { const c = document.createElementNS(NS, 'circle'); const [x, y] = pos(k); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 13); c.setAttribute('class', 'node'); svg.appendChild(c); return c; });
  svg.appendChild(comet);
  let at = 0, anim = null;
  const place = (f) => { const a = -Math.PI / 2 + f * 2 * Math.PI / 5; comet.setAttribute('cx', 260 + R * Math.cos(a)); comet.setAttribute('cy', 260 + R * Math.sin(a)); };
  const go = (k) => {
    $$('#steps li').forEach((li, i) => li.classList.toggle('on', i === k));
    nodes.forEach((n, i) => { n.classList.toggle('on', i <= k); n.setAttribute('r', i === k ? 17 : 13); });
    lit.style.strokeDasharray = `${(C * k) / 5} ${C}`;
    const from = at, to = k; at = k;
    if (reduce) { place(to); return; }
    cancelAnimationFrame(anim); const t0 = performance.now(), d = 520;
    const step = (now) => { const x = Math.min(1, (now - t0) / d); const e = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; place(from + (to - from) * e); if (x < 1) anim = requestAnimationFrame(step); };
    anim = requestAnimationFrame(step);
  };
  $$('#steps li').forEach((li, i) => li.querySelector('button').addEventListener('click', () => go(i)));
  $('#steps').addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const k = (at + (e.key === 'ArrowDown' ? 1 : 4)) % 5; go(k); $$('#steps button')[k].focus(); } });
  go(0);
  }

  // difficulty rule simulator (roadmap rule, illustrative): two misses in a row -> smaller, three done -> bigger
  const STEPS = ['one minute', 'two minutes', 'five minutes', 'ten minutes', 'fifteen minutes', 'twenty minutes'];
  let lvl = 1, streak = 0, miss = 0, hist = [];
  const days = $('#days'), bars = $('#bars'), read = $('#simread');
  if (days) {
  const MAX = 22;
  const draw = () => {
    days.innerHTML = ''; bars.innerHTML = '';
    hist.slice(-MAX).forEach((d) => {
      const i = document.createElement('i'); i.className = d.a; days.appendChild(i);
      const b = document.createElement('i'); b.style.height = `${(d.l + 1) * 22}px`; if (d.up) b.className = 'up'; bars.appendChild(b);
    });
  };
  $$('#sim [data-a]').forEach((btn) => btn.addEventListener('click', () => {
    const a = btn.dataset.a; let why = '';
    if (a === 'reset') { lvl = 1; streak = 0; miss = 0; hist = []; draw(); read.textContent = 'Next step: two minutes. Tap a day.'; return; }
    const prev = lvl;
    if (a === 'done') { streak++; miss = 0; if (streak === 3) { lvl = Math.min(STEPS.length - 1, lvl + 1); streak = 0; why = 'three in a row, so the step grows'; } }
    if (a === 'no') { miss++; streak = 0; if (miss >= 2) { lvl = Math.max(0, lvl - 1); miss = 0; why = 'two misses in a row, so the step gets smaller'; } }
    if (a === 'skip') why = 'skipped: unlogged, not failed';
    hist.push({ a, l: lvl, up: lvl > prev }); draw();
    read.textContent = `Next step: ${STEPS[lvl]}.${why ? ' ' + why[0].toUpperCase() + why.slice(1) + '.' : ''}`;
  }));

  }

  // card spotlight follows the pointer
  $$('.card').forEach((c) => c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', `${e.clientX - r.left}px`); c.style.setProperty('--my', `${e.clientY - r.top}px`); }));


  // 7-day specimen card (front page): pure client-side, no network
  (() => {
    const strip = $('#strip'); if (!strip) return;
    const SYM = { done: '✓', no: '✗', skip: '—' };
    const START = ['done', 'done', 'skip', 'done'];
    let log = START.slice();
    const status = $('#status'), note = $('#note'), rec = $('#receipt'), rt = $('#r-title'), rb = $('#r-body');
    const ctl = $$('#ctl [data-a]'), reset = $('#reset');
    const verdict = () => {
      const done = log.filter((x) => x === 'done').length, no = log.filter((x) => x === 'no').length, logged = done + no;
      if (logged < 5) return ['inc', 'Inconclusive — skipped ≠ failed', "Not enough logged days to call it. Limitless admits when it doesn't know instead of guessing."];
      if (no >= 2) return ['bad', "Didn't help", 'Your falsifier hit (2+ misses). Drop it cleanly and try one new habit next week.'];
      return ['ok', 'Supports prediction', 'Held up across your logged days. Keep it or test your next habit.'];
    };
    const render = (msg) => {
      strip.innerHTML = '';
      for (let i = 0; i < 7; i++) {
        const li = document.createElement('li'); const v = log[i];
        li.dataset.n = i + 1; li.textContent = v ? SYM[v] : '';
        li.className = v || (i === log.length ? 'next' : '');
        li.setAttribute('aria-label', `Day ${i + 1}: ${v || 'not logged yet'}`);
        strip.appendChild(li);
      }
      const n = log.length, skips = log.filter((x) => x === 'skip').length, full = n === 7;
      status.textContent = full
        ? `Day 7 of 7 · ${skips} skip${skips === 1 ? '' : 's'} (unlogged). Week complete.`
        : `Day ${n} of 7 · ${skips} skip${skips === 1 ? '' : 's'} (unlogged — skipping isn't failing). Tap day${n === 6 ? ' 7' : `s ${n + 1}–7`}:`;
      ctl.forEach((b) => { b.disabled = full && b !== reset; });
      reset.classList.toggle('hl', full);
      note.textContent = msg || '';
      if (full) { const [k, t, b] = verdict(); rec.className = 'receipt ' + k; rt.textContent = t; rb.textContent = b; rec.hidden = false; }
      else rec.hidden = true;
    };
    ctl.forEach((b) => b.addEventListener('click', () => {
      const a = b.dataset.a;
      if (a === 'reset') { log = START.slice(); render(); return; }
      if (log.length >= 7) return;
      log.push(a); render(a === 'skip' ? 'Skipped = unlogged, not failed' : '');
    }));
    const PRE = { supports: ['done', 'done', 'done'], no: ['no', 'no', 'done'], inc: ['skip', 'skip', 'done'] };
    $$('.presets [data-p]').forEach((b) => b.addEventListener('click', () => { log = START.concat(PRE[b.dataset.p]); render(); }));
    render();
  })();

  // copy the install command
  const toast = $('#toast');
  $$('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast.textContent = 'Copied the clone command'; }
    catch { toast.textContent = 'Select the command to copy it'; }
    toast.classList.add('on'); setTimeout(() => toast.classList.remove('on'), 1600);
  }));

  // page counter: one POST per browser session, otherwise a read; stores a single total server-side
  (async () => {
    const el = $('#views'), n = $('#viewsN');
    if (!el || !n || !('fetch' in window)) return;
    let seen = false;
    try { seen = sessionStorage.getItem('limitless-counted') === '1'; } catch {}
    try {
      const r = await fetch('/api/views', { method: seen ? 'GET' : 'POST' });
      if (!r.ok) return;
      const { views } = await r.json();
      if (!Number.isFinite(views)) return;
      if (!seen) { try { sessionStorage.setItem('limitless-counted', '1'); } catch {} }
      n.textContent = views.toLocaleString('en-US');
      el.hidden = false;
    } catch {}
  })();

  // reveal sections as they enter
  if (!reduce && document.body.dataset.reveal !== 'off' && 'IntersectionObserver' in window) {
    const els = $$('.sec, .loopwrap, .layers, .sim, .card, .moment > *, .node, .tiers li, .road li, .code');
    els.forEach((el) => el.classList.add('reveal'));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach((el, i) => { el.style.transitionDelay = `${(i % 3) * 55}ms`; io.observe(el); });
  }
})();
