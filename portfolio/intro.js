(() => {
  const $ = (selector) => document.querySelector(selector);
  const stage = $('#stage');
  const rulers = $('.rulers');
  const bar = $('.showbar');
  const status = $('#simulation');
  const swatches = $('#agent-swatches');
  const progress = $('#progress');
  const pause = $('#pause');
  const skip = $('#skip');
  const replay = $('#replay');
  const tour = $('#tour');
  const speed = $('#speed');
  const filters = $('.project-filters');
  const toolFilter = $('#tool-filter');
  const filterStatus = $('#filter-status');
  const projectCards = [...document.querySelectorAll('.projects .card')];
  const projectTools = new Map(projectCards.map((card) => [
    card, new Set([...card.querySelectorAll('.project-tools li')].map((tool) => tool.textContent.trim()))
  ]));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const palette = ['#ff737c', '#86dcf8', '#aadf91', '#ffc577', '#d9a9ff', '#80ebcf'];
  const desktopPhases = [
    ['.header', .012, .037],
    ['.hero-backdrop', .034, .112],
    ['.hero', .106, .205],
    ['#work', .246, .51],
    ['#about', .522, .615],
    ['#services', .625, .655],
    ['#experience', .665, .705],
    ['#resume', .715, .74],
    ['#process', .75, .782],
    ['#contact', .786, .854],
    ['footer', .865, .878]
  ];
  const names = ['Nova', 'Pixel', 'Echo', 'Orbit', 'Flux', 'Lumen', 'Atlas', 'Iris', 'Halo', 'Pico', 'Solis', 'Vega'];
  const bypass = new URLSearchParams(location.search).has('nobuild');
  const limit = (value) => Math.min(1, Math.max(0, value));
  const ease = (value) => 1 - (1 - limit(value)) ** 3;
  const create = (tag, className) => Object.assign(document.createElement(tag), { className });
  let run;

  function setFilter(category, tool = toolFilter.value) {
    toolFilter.value = tool;
    for (const button of filters.querySelectorAll('[data-filter]')) {
      button.setAttribute('aria-pressed', String(button.dataset.filter === category));
    }
    let visible = 0;
    for (const card of projectCards) {
      const categoryMatches = category === 'All' || card.dataset.category === category;
      card.hidden = !(categoryMatches && (!tool || projectTools.get(card).has(tool)));
      if (!card.hidden) visible++;
    }
    filterStatus.textContent = visible === 0 ? 'No projects match these filters.' : '';
  }

  filters.hidden = false;
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (button) setFilter(button.dataset.filter);
  });

  toolFilter.addEventListener('change', () => {
    setFilter(filters.querySelector('[aria-pressed="true"]').dataset.filter);
  });

  for (const link of document.querySelectorAll('#services a[href^="#project-"]')) {
    link.addEventListener('click', () => setFilter('All', ''));
  }

  const cvPreview = $('.resume-preview');
  cvPreview.hidden = false;
  cvPreview.addEventListener('toggle', () => {
    const frame = cvPreview.querySelector('iframe');
    if (cvPreview.open && !frame.hasAttribute('src')) frame.src = frame.dataset.src;
  });

  const inquiry = $('.inquiry-form');
  inquiry.hidden = false;
  inquiry.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = new FormData(inquiry);
    const subject = encodeURIComponent(fields.get('subject').trim());
    const body = encodeURIComponent([
      fields.get('message').trim(), '', fields.get('name').trim(), fields.get('email').trim()
    ].join('\r\n'));
    window.location.href = `mailto:${inquiry.dataset.email}?subject=${subject}&body=${body}`;
  });

  const nav = [...document.querySelectorAll('.header nav a')];
  const content = [...document.querySelectorAll('.header,main,footer')];
  function updateNav() {
    const sections = nav.map((link) => $(link.hash));
    const current = sections.findLastIndex((section) => section.getBoundingClientRect().top <= 160);
    nav.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function measure() {
    const selector = '.header,.b,[data-build],main h2,main h3,main p,main a,main img,main video,main summary,main li,main button,main label,main select,.header a,footer a,.footer-wordmark';
    return [...document.querySelectorAll(selector)]
      .filter((item) => !hasAtomicAncestor(item, selector))
      .map((item, order) => {
        return { item, order, ...boxFor(item),
          effect: item.matches('.header') ? 'frame' : item.dataset.effect || item.dataset.build || (item.hasAttribute('data-container') ? 'container' : item.matches('img,video') ? 'image' : 'text') };
      })
      .filter(({ w, h }) => w > 0 && h > 0)
      .sort((a, b) => Math.floor(a.y / 60) - Math.floor(b.y / 60) || a.order - b.order);
  }

  function boxFor(item) {
    const transform = item.style.transform;
    if (transform) item.style.removeProperty('transform');
    const rect = item.getBoundingClientRect();
    if (transform) item.style.transform = transform;
    return {
      x: rect.left + scrollX, y: rect.top + scrollY,
      w: rect.width, h: rect.height
    };
  }

  function updateGeometry() {
    if (!run) return;
    for (const layer of run.layers) {
      Object.assign(layer, boxFor(layer.item));
      // Sticky navigation was measured at the document origin.
      if (layer.item.closest('.header')) layer.y -= scrollY;
    }
  }

  function hasAtomicAncestor(item, selector) {
    for (let parent = item.parentElement; parent; parent = parent.parentElement) {
      if (parent.matches(selector) && !parent.hasAttribute('data-container') && !parent.matches('.header')) return true;
    }
    return false;
  }

  function makeActor(index, arrival) {
    const cursor = create('div', 'avatar');
    cursor.innerHTML = '<svg viewBox="0 0 17 22" aria-hidden="true"><path d="M1 1 16 13 9 14 6 21Z"/></svg><span></span>';
    cursor.lastElementChild.textContent = names[index % names.length] + (index >= names.length ? ' ' + (1 + Math.floor(index / names.length)) : '');
    const outline = create('div', 'selection');
    outline.append(create('small', ''), create('i', ''));
    const color = palette[index % palette.length];
    const trails = Array.from({ length: 4 }, () => create('i', 'trail'));
    for (const element of [outline, cursor, ...trails]) {
      element.style.setProperty('--agent', color);
      element.hidden = true;
      stage.append(element);
    }
    return { cursor, outline, trails, index, color, arrival, free: arrival, x: -40, y: 96 + index * 12, jobs: [] };
  }

  function plan(layers, actors, extended, duration) {
    const span = extended ? .30 : .23;
    const step = (extended ? .80 : .68) / layers.length;
    const desktop = extended && !mobile.matches;
    const phaseTimes = new Map();
    if (desktop) {
      for (const [selector, start, end] of desktopPhases) {
        const group = layers.filter(({ item }) => !phaseTimes.has(item) && item.closest(selector));
        let slot = 0;
        const slots = group.map((layer, index) => {
          // Cards in the same row start together so the grid visibly assembles in parallel.
          const previous = group[index - 1];
          if (index && !(layer.effect === 'container' && previous.effect === 'container' && Math.abs(layer.y - previous.y) < 12)) slot++;
          return slot;
        });
        group.forEach(({ item }, index) => phaseTimes.set(item, start + (end - start) * slots[index] / Math.max(1, slot)));
      }
    }
    layers.forEach((layer, index) => {
      const scheduled = phaseTimes.get(layer.item) ?? .02 + index * step;
      const parent = layer.item.parentElement.closest('[data-container]');
      const start = Math.max(scheduled, layers.find((possible) => possible.item === parent)?.end ?? 0);
      const x = layer.x + Math.min(layer.w * .12, 43);
      const y = layer.y + Math.min(layer.h * .4, 34);
      const earliest = Math.min(...actors.map((actor) => Math.max(actor.free, start)));
      const pool = actors.filter((actor) => Math.max(actor.free, start) <= earliest + .008);
      const actor = pool.reduce((nearest, candidate) =>
        Math.hypot(candidate.x - x, candidate.y - y) < Math.hypot(nearest.x - x, nearest.y - y) ? candidate : nearest);
      const begin = Math.max(start, actor.free);
      const length = desktop
        ? ({ frame: .064, letter: .065, image: .066, container: .048 }[layer.effect] ?? .039)
        : extended ? Math.min(.11, span / Math.sqrt(1 + layers.length / 9)) : .075;
      layer.begin = begin;
      layer.end = begin + length;
      actor.jobs.push({ layer, fromX: actor.x, fromY: actor.y, x, y });
      actor.free = layer.end + Math.min(.012, 150 / duration);
      actor.x = Math.min(innerWidth - 75, layer.x + layer.w - 8);
      actor.y = layer.y + Math.min(layer.h, 150);
    });
    const max = Math.max(...layers.map(({ end }) => end));
    if (max > .92) {
      const factor = .92 / max;
      layers.forEach((layer) => { layer.begin *= factor; layer.end *= factor; });
      actors.forEach((actor) => { actor.arrival = Math.min(actor.arrival, actor.jobs[0]?.layer.begin ?? .91); });
    }
  }

  function reveal(layer, time) {
    const amount = ease((time - layer.begin - (layer.end - layer.begin) * .24) / ((layer.end - layer.begin) * .76));
    if (layer.effect === 'frame') {
      layer.done = amount === 1;
      return;
    }
    const style = layer.item.style;
    if (amount === 1) {
      if (!layer.done) {
        for (const property of ['opacity', 'clip-path', 'transform', 'filter']) style.removeProperty(property);
        layer.done = true;
      }
      return;
    }
    style.opacity = layer.effect === 'letter' ? amount : Number(amount > 0);
    if (layer.effect === 'image') {
      style.clipPath = `inset(0 0 ${(1 - amount) * 100}% 0)`;
      style.filter = `blur(${(1 - amount) * 5}px) grayscale(${1 - amount}) brightness(${1 + (1 - amount) * .5})`;
    } else if (layer.effect === 'letter') {
      style.transform = `translateY(${(1 - amount) * 24}px)`;
      style.filter = `blur(${(1 - amount) * 12}px)`;
    } else {
      const edge = (1 - amount) * 100;
      style.clipPath = `inset(0 ${edge}% ${layer.effect === 'container' ? edge : 0}% 0)`;
    }
  }

  function drawActor(actor, time, state) {
    const { cursor, outline, trails, jobs } = actor;
    const index = jobs.findIndex(({ layer }) => layer.end >= time);
    const age = time - actor.arrival;
    const show = age >= 0;
    cursor.hidden = !show;
    outline.hidden = true;
    if (!show) return;

    let x;
    let y;
    if (time >= .92) {
      const exit = ease((time - .92) / .08);
      const startX = Math.max(0, Math.min(innerWidth - 90, actor.x));
      x = startX + (innerWidth + 48 - startX) * exit;
      y = scrollY + Math.min(innerHeight * .64, 420) - exit * innerHeight * .8;
      cursor.style.opacity = 1 - exit;
      trails.forEach((trail, offset) => {
        trail.hidden = false;
        trail.style.transform = `translate3d(${x - (offset + 1) * 15}px,${y + offset * 8}px,0)`;
        trail.style.opacity = (1 - exit) / (1 + offset * .45);
      });
    } else if (index < 0 || time < jobs[index].layer.begin - .025) {
      const frontier = state.layers.find(({ end }) => end >= time) ?? state.layers.at(-1);
      x = innerWidth * (.19 + names.indexOf(cursor.lastElementChild.textContent.split(' ')[0]) * .047) + Math.sin(time * 90 + actor.arrival * 60) * 22;
      const drift = (actor.index * 43 % 229) - 98;
      y = frontier.y + drift + Math.cos(time * 83 + actor.index) * 22;

    } else {
      const { layer, fromX, fromY } = jobs[index];
      const phase = limit((time - layer.begin) / (layer.end - layer.begin));
      const travel = ease((time - layer.begin + .025) / (.025 + (layer.end - layer.begin) * .24));
      const scan = limit((phase - .24) / .76);
      const targetX = layer.x + Math.max(2, Math.min(layer.w - 4, layer.w * (layer.effect === 'image' ? .7 : scan)));
      const targetY = layer.y + (layer.effect === 'image' || layer.effect === 'container' ? layer.h * scan : Math.min(layer.h * .65, 36));
      x = fromX + (targetX - fromX) * travel;
      y = fromY + (targetY - fromY) * travel - Math.sin(travel * Math.PI) * 36;
      outline.hidden = phase <= 0;
      outline.classList.toggle('label-below', layer.y - scrollY < 24);
      outline.style.transform = `translate3d(${layer.x - 2}px,${layer.y - 2}px,0)`;
      outline.style.width = `${layer.w + 4}px`;
      outline.style.height = `${layer.h + 4}px`;
      outline.style.opacity = Math.min(1, (1 - phase) * 7);
      const kind = layer.item.classList[0];
      const label = kind && kind !== 'b' ? `${layer.item.localName}.${kind}` : layer.item.localName;
      outline.firstElementChild.textContent = `${label} · ${Math.round(layer.w)} × ${Math.round(layer.h)}`;
      outline.lastElementChild.style.transform = `scaleX(${phase})`;
    }
    if (time < .92) {
      const entrance = ease(age * state.duration / 420);
      const entranceX = actor.arrival === 0 ? 9 + (actor.index % 4) * 22 : -82;
      const entranceY = actor.arrival === 0 ? 82 + actor.index * Math.min(47, innerHeight / 20) : y;
      x = entranceX + (x - entranceX) * entrance;
      y = entranceY + (y - entranceY) * entrance - Math.sin(entrance * Math.PI) * 34;
    }
    cursor.style.transform = `translate3d(${Math.min(x, time >= .92 ? x : innerWidth - 70)}px,${y}px,0)`;
  }

  function tick(now) {
    const state = run;
    if (!state) return;
    state.frame = 0;
    const delta = state.last === null ? 0 : Math.min(48, now - state.last);
    state.last = now;
    state.elapsed += delta * state.speed;
    const time = limit(state.elapsed / state.duration);
    if (time === 1) {
      finish('complete');
      return;
    }
    for (const layer of state.layers) if (!layer.done) reveal(layer, time);
    for (const actor of state.actors) drawActor(actor, time, state);
    const active = state.actors.filter(({ arrival }) => arrival <= time).length;
    const complete = state.layers.filter(({ done }) => done).length;
    const label = `${active} agents · ${complete}/${state.layers.length} layers`;
    if (status.textContent !== label) status.textContent = label;
    progress.style.transform = `scaleX(${time})`;
    rulers.style.opacity = .68 * (1 - limit((time - .92) / .08));
    for (const mark of state.marks) mark.style.opacity = 1 - limit((time - .06) * 8);
    if (state.touring) {
      const frontier = state.layers.find(({ done }) => !done) ?? state.layers.at(-1);
      const work = $('#work');
      const workTop = work.getBoundingClientRect().top + scrollY;
      const headingTop = $('#work-title').getBoundingClientRect().top + scrollY;
      const workFraming = Math.max(0, headingTop - innerHeight * .21);
      const follow = Math.max(0, Math.max(frontier.y, time >= .285 ? workTop : 0) - innerHeight * .3);
      const openingPan = workFraming * ease((time - .208) / .072);
      const resumeFollow = ease((time - .336) / .045);
      const destination = openingPan + (follow - openingPan) * resumeFollow;
      const distance = destination - scrollY;
      if (time < .92 && Math.abs(distance) > 2) window.scrollTo(0, scrollY + distance * Math.min(.22, delta / 140));
    }
    schedule();
  }

  function schedule() {
    if (run && !run.paused && !document.hidden && !run.frame) run.frame = requestAnimationFrame(tick);
  }

  function stopClock() {
    if (!run) return;
    cancelAnimationFrame(run.frame);
    run.frame = 0;
    run.last = null;
  }

  function setTouring(value) {
    if (!run) return;
    run.touring = value && !mobile.matches;
    tour.setAttribute('aria-pressed', String(run.touring));
  }

  const counter = $('[data-count]');
  const total = Number(counter.dataset.count);
  let countFrame = 0;
  const watchCount = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || motion.matches || document.hidden || countFrame) {
      if (!entry.isIntersecting) resetCount();
      return;
    }
    const started = performance.now();
    const advance = (now) => {
      if (run || motion.matches || document.hidden) {
        resetCount();
        return;
      }
      const value = ease((now - started) / 680);
      counter.textContent = Math.round(total * value);
      countFrame = value < 1 ? requestAnimationFrame(advance) : 0;
      if (value === 1) watchCount.disconnect();
    };
    countFrame = requestAnimationFrame(advance);
  });

  function resetCount() {
    cancelAnimationFrame(countFrame);
    countFrame = 0;
    counter.textContent = total;
  }

  function finish(action) {
    document.documentElement.classList.remove('prebuild');
    if (!run) return;
    const state = run;
    stopClock();
    run = undefined;
    for (const region of content) region.inert = false;
    for (const { item } of state.layers) {
      for (const property of ['opacity', 'clip-path', 'transform', 'filter']) item.style.removeProperty(property);
    }
    stage.replaceChildren();
    swatches.replaceChildren();
    bar.classList.remove('is-running');
    stage.hidden = rulers.hidden = true;
    rulers.style.removeProperty('opacity');
    progress.style.removeProperty('transform');
    const restoreFocus = [pause, skip, tour, speed].includes(document.activeElement);
    tour.hidden = speed.hidden = pause.hidden = skip.hidden = true;
    replay.hidden = false;
    status.textContent = action === 'complete'
      ? `Simulation · Rebuilt by ${state.actors.length} agents in ${(state.duration / 1000).toFixed(1)}s`
      : 'Build simulation';
    if (action === 'complete' && !motion.matches) watchCount.observe(counter);
    if (restoreFocus) replay.focus({ preventScroll: true });
  }

  function start(extended, { optedIn = false } = {}) {
    if (bypass || run || (motion.matches && !optedIn)) return;
    watchCount.disconnect();
    resetCount();
    setFilter('All', '');
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    const layers = measure();
    const duration = Number(document.body.dataset[extended ? 'replay' : 'first']);
    const count = mobile.matches ? (extended ? 8 : 4) : (extended ? 30 : 12);
    const initial = mobile.matches ? 4 : 12;
    const actors = Array.from({ length: count }, (_, index) =>
      makeActor(index, index < initial ? 0 : Math.ceil((index - initial + 1) / 3) * 2000 / duration));
    plan(layers, actors, extended, duration);
    const marks = [[.08, 170], [.16, 95], [.23, 305], [.29, 660], [.42, 135], [.47, 495], [.60, 350], [.68, 635], [.75, 112], [.86, 440], [.91, 260], [.95, 125]].map(([left, top]) => {
      const mark = create('span', 'registration');
      mark.textContent = '+';
      mark.style.left = `${left * 100}%`;
      mark.style.top = `${top}px`;
      stage.append(mark);
      return mark;
    });
    for (const color of palette) {
      const swatch = create('i', '');
      swatch.style.background = color;
      swatches.append(swatch);
    }
    status.textContent = `${initial} agents · 0/${layers.length} layers`;
    run = { layers, actors, marks, duration, elapsed: 0, frame: 0, last: null, paused: false, speed: 1 };
    setTouring(extended && !motion.matches);
    for (const region of content) region.inert = true;
    for (const layer of layers) reveal(layer, 0);
    for (const actor of actors) drawActor(actor, 0, run);
    stage.hidden = rulers.hidden = false;
    document.documentElement.classList.remove('prebuild');
    speed.hidden = pause.hidden = skip.hidden = false;
    tour.hidden = mobile.matches;
    const moveFocus = document.activeElement === replay;
    replay.hidden = true;
    replay.textContent = '↻ Replay build';
    speed.textContent = '1×';
    speed.setAttribute('aria-label', 'Playback speed 1 times');
    pause.textContent = 'Pause';
    bar.classList.add('is-running');
    if (moveFocus) pause.focus({ preventScroll: true });
    schedule();
  }

  bar.hidden = bypass;
  const image = $('.art-frame img');
  image.addEventListener('error', () => { image.hidden = true; }, { once: true });
  if (image.complete && !image.naturalWidth) image.hidden = true;
  document.fonts.ready.then(updateGeometry);

  replay.addEventListener('click', () => start(true, { optedIn: true }));
  skip.addEventListener('click', () => finish('skip'));
  pause.addEventListener('click', () => {
    if (!run) return;
    run.paused = !run.paused;
    pause.textContent = run.paused ? 'Resume' : 'Pause';
    if (run.paused) stopClock();
    else schedule();
  });
  speed.addEventListener('click', () => {
    if (!run) return;
    run.speed = run.speed === 4 ? 1 : run.speed * 2;
    speed.textContent = `${run.speed}×`;
    speed.setAttribute('aria-label', `Playback speed ${run.speed} times`);
  });
  tour.addEventListener('click', () => setTouring(!run?.touring));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopClock();
      resetCount();
    }
    else schedule();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') finish('skip');
    if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) setTouring(false);
  });
  for (const event of ['wheel', 'touchstart']) window.addEventListener(event, () => setTouring(false), { passive: true });
  $('.skip-link').addEventListener('click', () => finish('skip'));
  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', updateGeometry);
  motion.addEventListener('change', () => {
    watchCount.disconnect();
    resetCount();
    finish();
  });
  if (motion.matches || bypass) document.documentElement.classList.remove('prebuild');
  else start(!mobile.matches);
  updateNav();
})();
