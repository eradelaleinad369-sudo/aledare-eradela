(() => {
  const stage = document.querySelector('#stage');
  const bar = document.querySelector('.showbar');
  const pause = document.querySelector('#pause');
  const skip = document.querySelector('#skip');
  const replay = document.querySelector('#replay');
  const progress = document.querySelector('#progress');
  const items = Array.from(document.querySelectorAll('[data-build]'));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 700px)');
  const agents = [
    { label: 'Type', color: '#88acff' },
    { label: 'Layout', color: '#8de5d7' },
    { label: 'Visual', color: '#c3a2ff' }
  ];
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const ease = (value) => 1 - (1 - clamp(value)) ** 3;
  const make = (className) => Object.assign(document.createElement('div'), { className });
  let run;

  function finish(action) {
    if (!run) return;
    cancelAnimationFrame(run.frame);
    items.forEach((item) => {
      item.style.removeProperty('clip-path');
      item.style.removeProperty('opacity');
      item.style.removeProperty('transform');
    });
    stage.replaceChildren();
    stage.hidden = true;
    progress.style.removeProperty('transform');
    const restoreFocus = [pause, skip].includes(document.activeElement);
    skip.hidden = true;
    pause.hidden = true;
    replay.hidden = motion.matches;
    run = undefined;
    if (restoreFocus && !replay.hidden) replay.focus({ preventScroll: true });
    if (action === 'skip') document.querySelector('#main').focus({ preventScroll: true });
  }

  function draw(state) {
    const time = state.elapsed / state.duration;
    progress.style.transform = `scaleX(${clamp(time)})`;

    state.tasks.forEach(({ item, start, end }) => {
      const reveal = ease((time - start - .1) / (end - start - .1));
      const vertical = item.dataset.build === 'image';
      item.style.clipPath = vertical
        ? `inset(${(1 - reveal) * 100}% 0 0)`
        : `inset(0 ${(1 - reveal) * 100}% 0 0)`;
      item.style.opacity = reveal === 0 ? '0' : '1';
      item.style.transform = `translateY(${(1 - reveal) * 7}px)`;
    });

    state.actors.forEach(({ cursor, outline, tasks, index }) => {
      const next = tasks.findIndex((task) => time <= task.end);
      if (next === -1) {
        cursor.hidden = true;
        outline.hidden = true;
        return;
      }
      const task = tasks[next];
      const box = task.box;
      const prior = tasks[next - 1];
      const previous = prior?.box;
      const fromX = previous ? previous.right - 35 : innerWidth * (.28 + index * .19);
      const fromY = previous ? previous.top + 20 : innerHeight * (.12 + index * .09) + scrollY;
      const travel = ease((time - (prior?.end ?? 0)) / Math.max(.08, task.start - (prior?.end ?? 0) + .08));
      const targetX = Math.min(innerWidth - 69, box.right - 34);
      const x = fromX + (targetX - fromX) * travel;
      const y = fromY + (box.top + Math.min(box.height * .22, 32) - fromY) * travel - scrollY;
      cursor.hidden = y < -35 || y > innerHeight - 16;
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
      cursor.style.opacity = Math.min(clamp(time * 16), clamp((task.end - time) * 35));
      outline.hidden = time < task.start || box.bottom - scrollY < 0 || box.top - scrollY > innerHeight;
      outline.style.transform = `translate3d(${box.left - 3}px,${box.top - scrollY - 3}px,0)`;
      outline.style.width = `${box.width + 6}px`;
      outline.style.height = `${box.height + 6}px`;
      outline.style.opacity = Math.min(clamp((time - task.start) * 35), clamp((task.end - time) * 35));
    });
  }

  function schedule(state) {
    if (run !== state || state.paused || document.hidden || state.frame) return;
    state.frame = requestAnimationFrame((now) => {
      state.frame = 0;
      state.elapsed += state.last === null ? 0 : now - state.last;
      state.last = now;
      if (state.elapsed >= state.duration) {
        finish();
        return;
      }
      draw(state);
      schedule(state);
    });
  }

  function start(extended) {
    if (motion.matches || run) return;
    const timings = [[.03,.24],[.14,.39],[.37,.63],[.43,.68],[.65,.87],[.72,.96],[.2,.7]];
    if (mobile.matches) {
      timings[3] = [.27,.52];
      timings[5] = [.54,.75];
      timings[6] = [.77,.99];
    }
    const assignments = mobile.matches ? [1,0,0,1,0,1,1] : [1,0,0,1,0,1,2];
    const tasks = items.map((item, index) => {
      const rect = item.getBoundingClientRect();
      return {
        item, start: timings[index][0], end: timings[index][1], agent: assignments[index],
        box: { left: rect.left, right: rect.right, top: rect.top + scrollY, bottom: rect.bottom + scrollY, width: rect.width, height: rect.height }
      };
    });
    const actors = agents.slice(0, mobile.matches ? 2 : 3).map(({ label, color }, index) => {
      const cursor = make('avatar');
      const outline = make('selection');
      const badge = document.createElement('span');
      badge.textContent = label;
      cursor.append(document.createElement('i'), badge);
      for (const layer of [outline, cursor]) layer.style.setProperty('--agent', color);
      stage.append(outline, cursor);
      return { cursor, outline, tasks: tasks.filter((task) => task.agent === index).sort((a,b) => a.start - b.start), index };
    });
    const duration = Number(document.body.dataset[extended ? 'replay' : 'first']);
    run = { tasks, actors, duration, elapsed: 0, last: null, frame: 0, paused: false };
    stage.hidden = false;
    skip.hidden = false;
    pause.hidden = false;
    pause.textContent = 'Pause';
    const moveFocus = document.activeElement === replay;
    replay.hidden = true;
    if (moveFocus) pause.focus({ preventScroll: true });
    draw(run);
    schedule(run);
  }

  bar.hidden = motion.matches;
  replay.addEventListener('click', () => {
    window.scrollTo(0, 0);
    start(true);
  });
  skip.addEventListener('click', () => finish('skip'));
  pause.addEventListener('click', () => {
    if (!run) return;
    run.paused = !run.paused;
    run.last = null;
    if (run.paused) {
      cancelAnimationFrame(run.frame);
      run.frame = 0;
    }
    pause.textContent = run.paused ? 'Resume' : 'Pause';
    schedule(run);
  });
  document.addEventListener('visibilitychange', () => {
    if (!run) return;
    run.last = null;
    if (document.hidden) {
      cancelAnimationFrame(run.frame);
      run.frame = 0;
    }
    schedule(run);
  });
  document.addEventListener('focusin', ({ target }) => {
    if (run && target.closest('[data-build]')) finish();
  });
  window.addEventListener('resize', () => finish());
  window.addEventListener('scroll', () => { if (run) draw(run); }, { passive:true });
  window.addEventListener('hashchange', () => finish());
  motion.addEventListener('change', () => {
    finish();
    bar.hidden = motion.matches;
    replay.hidden = motion.matches;
  });
  document.addEventListener('keydown', (event) => {
    if (run && event.key === 'Escape') finish('skip');
  });

  const art = document.querySelector('.art-frame img');
  art.addEventListener('error', () => { art.hidden = true; });
  const preparationStarted = performance.now();
  const ready = Promise.allSettled([document.fonts.ready, art.decode()]);
  ready.then(() => {
    if (art.naturalWidth === 0) art.hidden = true;
    if (!motion.matches && !location.hash && scrollY === 0 && !document.hidden && performance.now() - preparationStarted < 1200) start(false);
  });
})();
