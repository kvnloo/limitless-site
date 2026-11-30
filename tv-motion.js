// Motion illustrates the plate; nothing here reads device data or changes a sample value.
(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  if (!('IntersectionObserver' in window)) return;
  const NS = 'http://www.w3.org/2000/svg';
  const clamp = (n, max = 1) => Math.max(0, Math.min(n, max));
  const approach = (a, b, dt, tau) => a + (b - a) * (1 - Math.exp(-dt / tau));
  const el = (tag, attrs, parent) => {
    const node = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    parent.append(node);
    return node;
  };
  const sections = [...document.querySelectorAll('[data-vision-motion]')].map(figure => ({
    figure, img: figure.querySelector('img'), kind: figure.dataset.visionMotion,
    paint: null, visible: false, phase: 0, dawn: 0, speed: 0,
  }));

  function mount(s, index) {
    // Artwork registration uses the approved 16:9 plates at half their source resolution.
    const svg = el('svg', { viewBox: '0 0 836 470', class: 'vision-art', 'aria-hidden': 'true', focusable: 'false' }, s.img.parentNode);
    const defs = el('defs', {}, svg);
    const glow = (id, color, radius, strength, yRadius = radius, parent = svg) => {
      const name = `vision-${index}-${id}`;
      const grad = el('radialGradient', { id: name }, defs);
      el('stop', { offset: 0, 'stop-color': color, 'stop-opacity': strength }, grad);
      el('stop', { offset: '.46', 'stop-color': color, 'stop-opacity': strength * .33 }, grad);
      el('stop', { offset: 1, 'stop-color': color, 'stop-opacity': 0 }, grad);
      return el('ellipse', { rx: radius, ry: yRadius, fill: `url(#${name})` }, parent);
    };
    const move = (node, x, y) => node.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
    const opacity = (node, alpha) => node.setAttribute('opacity', alpha.toFixed(3));
    const path = d => {
      const shape = el('path', { d, fill: 'none', stroke: 'none' }, defs);
      const length = shape.getTotalLength();
      return p => shape.getPointAtLength(clamp(p) * length);
    };
    const light = (id, d, color, radius, strength, bead = 0) => {
      const point = path(d);
      const group = el('g', {}, svg);
      glow(id, color, radius, strength, radius, group);
      if (bead) el('circle', { r: bead, fill: color, opacity: '.94' }, group);
      return (p, alpha = 1) => {
        const { x, y } = point(p);
        move(group, x, y);
        opacity(group, alpha);
      };
    };

    if (s.kind === 'today') {
      const dawn = glow('dawn', '#ffcb7e', 110, .34);
      move(dawn, 282, 127);
      const daylight = light('day', 'M 282 125 Q 337 99 392 94 Q 524 82 628 168 Q 698 221 722 305', '#ffe1a5', 30, .7, 4.3);
      return (p, dt) => {
        s.dawn += dt;
        opacity(dawn, s.figure.closest('.tv-post') ? .9 * Math.sin(Math.PI * clamp(s.dawn / .96)) : 0);
        daylight(p, clamp(p * 8));
      };
    }
    if (s.kind === 'sleep') {
      const scan = light('trace', 'M 27 206 Q 57 207 79 201 T 115 208 Q 140 209 182 174 Q 201 161 218 202 Q 250 239 298 209 Q 326 186 352 201 Q 373 180 396 194 T 453 210 Q 481 196 500 161 Q 513 137 532 177 Q 561 250 577 237 Q 598 212 624 198 T 653 203 Q 669 214 694 192 Q 734 160 773 195 Q 793 206 818 205', '#e5f6e7', 42, .31);
      return (_, dt) => {
        s.phase = (s.phase + dt / 9) % 1;
        scan(s.phase, Math.sin(Math.PI * s.phase) ** .7);
      };
    }
    if (s.kind === 'layers') {
      const outlines = [
        'M 286 345 Q 286 330 424 318 Q 609 298 660 309 L 745 342 Q 767 351 753 363 Q 737 374 419 385 Q 385 388 303 364 Q 282 358 286 345 Z',
        'M 333 279 Q 333 266 569 248 Q 626 244 644 254 L 704 277 Q 720 289 679 291 L 421 305 Q 398 306 345 291 Q 330 288 333 279 Z',
        'M 373 220 Q 372 207 551 196 Q 591 191 605 197 L 659 218 Q 676 229 646 232 L 450 243 Q 424 247 381 227 Q 372 225 373 220 Z',
      ];
      const layers = outlines.map((d, i) => {
        const edge = el('path', { d, fill: 'none', stroke: i === 0 ? '#ffd9a1' : '#f3ece0', 'stroke-width': 3, opacity: 0 }, svg);
        return edge;
      });
      return p => layers.forEach((edge, i) => opacity(edge, .64 * Math.max(0, 1 - Math.abs(p * 3.7 - i - .45) / .8)));
    }
    if (s.kind === 'flow') {
      const accent = light('arc', 'M 397 445 C 405 304 508 186 667 181', '#ffe3ac', 42, .67, 3.3);
      return p => accent(p, Math.sin(Math.PI * p) ** .65);
    }
    if (s.kind === 'week') {
      const marks = [96, 164, 233, 302].map((x, i) => {
        const ring = el('circle', { cx: x, cy: 223, r: 25.6, fill: 'none', stroke: '#f0dcfa', 'stroke-width': 2.6, opacity: 0 }, svg);
        const glint = glow(`mark${i}`, '#e5c9ff', 35, i === 3 ? .14 : .29);
        move(glint, x, 222);
        return a => { opacity(ring, a * .65); opacity(glint, a); };
      });
      return p => marks.forEach((mark, i) => mark(Math.max(0, 1 - Math.abs(p * 4.8 - i - .8) / .78)));
    }
    if (s.kind === 'bike') {
      // The fixed chassis and disconnected callout are from the original image.
      // Rotate in the side plane, then project onto the ellipse of the flywheel.
      const wheel = el('g', { transform: 'translate(588 327) skewX(-12) scale(.78 1)' }, svg);
      el('circle', { r: 22, fill: '#131311', stroke: '#454038', 'stroke-width': '.85' }, wheel);
      const rotor = el('g', {}, wheel);
      for (let i = 0; i < 14; i++) {
        const a = i * Math.PI / 7;
        el('line', { x1: 11 * Math.cos(a), y1: 11 * Math.sin(a), x2: 19 * Math.cos(a), y2: 19 * Math.sin(a), stroke: i === 0 ? '#a9997e' : '#4c4740', 'stroke-width': i === 0 ? 1.6 : 1.15, 'stroke-linecap': 'round' }, rotor);
      }
      el('line', { x1: 590, y1: 328, x2: 611, y2: 327, stroke: '#aaa391', 'stroke-width': '.85' }, svg);
      el('circle', { cx: 590, cy: 328, r: 1.6, fill: '#e7dfce' }, svg);
      const crank = el('g', { transform: 'translate(541 342) skewX(-11) scale(.78 1)' }, svg);
      el('circle', { r: 7.5, fill: '#1b1915', stroke: '#51473a', 'stroke-width': 1.25 }, crank);
      const arm = el('g', {}, crank);
      el('path', { d: 'M0 -15 V15', stroke: '#766c5b', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, arm);
      const pedals = [-15, 15].map((y, i) => el('rect', { x: -6, y: y - 1.9, width: 12, height: 3.8, rx: 1.35, fill: i ? '#a9987a' : '#514b40', stroke: '#171611', 'stroke-width': '.9' }, arm));
      el('circle', { r: 2.8, fill: '#97886f', stroke: '#2d2820', 'stroke-width': 1.1 }, crank);
      return (_, dt, velocity) => {
        const target = clamp(velocity / 1450) * 660;
        s.speed = approach(s.speed, target, dt, target ? .10 : .27);
        if (s.speed < 1.0 && !target) s.speed = 0;
        s.phase = (s.phase + s.speed * dt) % 1800;
        arm.setAttribute('transform', `rotate(${s.phase})`);
        rotor.setAttribute('transform', `rotate(${s.phase * 2.6})`);
        pedals.forEach((pedal, i) => pedal.setAttribute('transform', `rotate(${-s.phase} 0 ${i ? 15 : -15})`));
      };
    }
  }

  let frame = 0, last = 0, lastY = window.scrollY, speed = 0, movedAt = -Infinity;
  const idle = () => { last = 0; lastY = window.scrollY; speed = 0; movedAt = -Infinity; };
  const schedule = () => {
    if (!frame && !document.hidden && !preference.matches && sections.some(s => s.visible)) frame = requestAnimationFrame(draw);
  };
  function draw(now) {
    frame = 0;
    const dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60;
    const y = window.scrollY;
    const delta = Math.abs(y - lastY);
    if (delta > .1) movedAt = now;
    speed = approach(speed, delta > .1 ? clamp(delta / dt, 1800) : now - movedAt < 54 ? speed : 0, dt, .055);
    if (speed < 5) speed = 0;
    last = now;
    lastY = y;
    // Read positions first; writes never affect the figure's layout.
    const visible = sections.filter(s => s.visible && s.img.complete && s.img.naturalWidth);
    let running = false;
    for (const [s, rect] of visible.map(s => [s, s.img.getBoundingClientRect()])) {
      const p = clamp((innerHeight * .78 - rect.top) / (innerHeight * .50 + rect.height * .25));
      s.paint ??= mount(s, sections.indexOf(s));
      s.paint(p, dt, speed);
      running ||= s.kind === 'sleep' || s.kind === 'bike' && (s.speed > 0 || speed > 0) || s.kind === 'today' && s.dawn < 1;
    }
    if (running) schedule();
    else idle();
  }
  addEventListener('scroll', () => {
    // Keep the previous resting position on the first frame of a new impulse.
    schedule();
  }, { passive: true });
  addEventListener('resize', schedule, { passive: true });
  sections.forEach(s => s.img.addEventListener('load', schedule));
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const s = sections.find(s => s.img === entry.target);
      s.visible = entry.isIntersecting;
      if (!s.visible) s.speed = 0;
    });
    schedule();
  });
  sections.forEach(s => observer.observe(s.img));
  preference.addEventListener('change', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    idle();
    if (preference.matches) {
      sections.forEach(s => {
        s.figure.querySelector('.vision-art')?.remove();
        s.paint = null; s.speed = 0; s.phase = 0; s.dawn = 1;
      });
    } else schedule();
  });
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    idle();
    sections.forEach(s => { s.speed = 0; });
    schedule();
  });
})();
