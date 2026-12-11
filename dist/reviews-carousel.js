export function createAutoplay({advance, delay = 5000, setTimer = setTimeout, clearTimer = clearTimeout, onState = () => {}}) {
  const reasons = new Set();
  let timer;
  let destroyed = false;
  function restart() {
    clearTimer(timer);
    timer = undefined;
    const running = !destroyed && reasons.size === 0;
    onState(running);
    if (running) timer = setTimer(() => {timer = undefined; advance(); restart();}, delay);
  }
  return {
    setPaused(reason, paused) {
      if (reasons.has(reason) === paused) return;
      if (paused) reasons.add(reason); else reasons.delete(reason);
      restart();
    },
    restart,
    destroy() {destroyed = true; restart();}
  };
}

export function nextReview(index, direction, count) {
  if (count < 2) return {index: 0, direction: 1};
  const nextDirection = index >= count - 1 ? -1 : index <= 0 ? 1 : direction;
  return {index: index + nextDirection, direction: nextDirection};
}

export function initReviewsCarousel(root = document, runtime = window) {
  const section = root.querySelector('.testimonials');
  if (!section) return () => {};
  const viewport = section.querySelector('.reviews');
  const cards = [...viewport.querySelectorAll('.review')];
  const toggle = section.querySelector('[data-review-toggle]');
  const dots = section.querySelector('.review-dots');
  const status = section.querySelector('.review-status');
  const progress = section.querySelector('.review-progress-fill');
  const preference = runtime.matchMedia('(prefers-reduced-motion: reduce)');
  const cleanups = [];
  let index = 0;
  let direction = 1;
  let userPaused = false;
  let moving = false;
  let settleTimer;
  const delay = 5000;

  const clones = cards.map(card => {
    const clone = card.cloneNode(true);
    clone.dataset.carouselClone = '';
    clone.setAttribute('aria-hidden', 'true');
    clone.inert = true;
    clone.classList.remove('reveal', 'motion-entered');
    viewport.append(clone);
    return clone;
  });

  const on = (element, event, handler, options) => {
    element.addEventListener(event, handler, options);
    cleanups.push(() => element.removeEventListener(event, handler, options));
  };
  const offset = card => card.offsetLeft - cards[0].offsetLeft;
  const cycle = () => offset(clones[0]);
  function instant(left) {
    viewport.classList.add('is-repositioning');
    viewport.scrollTo({left, behavior: 'instant'});
    viewport.classList.remove('is-repositioning');
  }
  function update() {
    const width = cycle();
    if (!width) return;
    const left = ((viewport.scrollLeft % width) + width) % width;
    index = cards.reduce((best, card, i) => Math.abs(offset(card) - left) < Math.abs(offset(cards[best]) - left) ? i : best, 0);
    cards.forEach((card, i) => card.classList.toggle('is-current', i === index));
    [...dots.children].forEach((button, i) => {
      button.setAttribute('aria-current', String(i === index));
      button.classList.toggle('active', i === index);
    });
  }
  function settle() {
    runtime.clearTimeout(settleTimer);
    const width = cycle();
    if (width && viewport.scrollLeft >= width - 1) instant(Math.max(0, viewport.scrollLeft - width));
    moving = false;
    update();
    autoplay.restart();
  }
  function go(next, manual = false) {
    if (manual) autoplay.restart();
    if (moving) instant(viewport.scrollLeft);
    moving = true;
    const forwardWrap = next >= cards.length;
    const backwardWrap = next < 0;
    if (backwardWrap) instant(cycle());
    const destination = forwardWrap ? cycle() : offset(cards[(next + cards.length) % cards.length]);
    viewport.scrollTo({left: destination, behavior: preference.matches ? 'instant' : 'smooth'});
    if (manual) status.textContent = `Đánh giá ${(next + cards.length) % cards.length + 1} trên ${cards.length}`;
    runtime.clearTimeout(settleTimer);
    settleTimer = runtime.setTimeout(settle, preference.matches ? 0 : 1100);
  }
  function pauseByUser(paused) {
    userPaused = paused;
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.setAttribute('aria-label', paused ? 'Tiếp tục tự chuyển đánh giá' : 'Tạm dừng tự chuyển đánh giá');
    toggle.classList.toggle('is-paused', paused);
    autoplay.setPaused('user', paused);
  }
  const autoplay = createAutoplay({
    advance: () => {
      const next = nextReview(index, direction, cards.length);
      direction = next.direction;
      go(next.index);
    },
    delay,
    setTimer: runtime.setTimeout.bind(runtime), clearTimer: runtime.clearTimeout.bind(runtime),
    onState(running) {
      section.classList.toggle('autoplay-running', running);
      // Restart the CSS timer without forcing layout or reading geometry.
      progress.getAnimations().forEach(animation => animation.cancel());
      if (running) progress.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}], {duration:delay, easing:'linear', fill:'forwards'});
    }
  });

  cards.forEach((card, i) => {
    card.setAttribute('role', 'group');
    card.setAttribute('aria-roledescription', 'thẻ đánh giá');
    card.setAttribute('aria-label', `${i + 1} / ${cards.length}`);
    const button = root.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Xem đánh giá ${i + 1}`);
    button.innerHTML = '<span></span>';
    dots.append(button);
    on(button, 'click', () => go(i, true));
  });
  section.querySelectorAll('[data-review]').forEach(button => on(button, 'click', () => go(index + Number(button.dataset.review), true)));
  on(toggle, 'click', () => {
    pauseByUser(!userPaused);
    autoplay.setPaused('keyboard-focus', false);
  });
  on(viewport, 'keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    go(event.key === 'Home' ? 0 : event.key === 'End' ? cards.length - 1 : index + (event.key === 'ArrowRight' ? 1 : -1), true);
  });
  on(viewport, 'pointerdown', () => {autoplay.setPaused('gesture', true); moving = false; instant(viewport.scrollLeft);});
  on(runtime, 'pointerup', () => autoplay.setPaused('gesture', false));
  on(runtime, 'pointercancel', () => autoplay.setPaused('gesture', false));
  on(viewport, 'wheel', event => {if (Math.abs(event.deltaX) > 3 || (event.shiftKey && Math.abs(event.deltaY) > 3)) autoplay.restart();}, {passive:true});
  on(section, 'focusin', event => {
    if (event.target.matches(':focus-visible')) autoplay.setPaused('keyboard-focus', true);
  });
  on(section, 'focusout', event => {if (!section.contains(event.relatedTarget)) autoplay.setPaused('keyboard-focus', false);});
  on(viewport, 'scroll', () => {
    update();
    runtime.clearTimeout(settleTimer);
    settleTimer = runtime.setTimeout(settle, 180);
  }, {passive:true});
  on(viewport, 'scrollend', settle);
  const syncVisibility = () => autoplay.setPaused('hidden-tab', root.hidden);
  const syncPreference = () => {
    autoplay.setPaused('reduced-motion', preference.matches);
    toggle.disabled = preference.matches;
    toggle.title = preference.matches ? 'Đã tắt tự chuyển theo cài đặt giảm chuyển động' : '';
    if (preference.matches) {instant(viewport.scrollLeft); moving = false;}
  };
  on(root, 'visibilitychange', syncVisibility);
  on(preference, 'change', syncPreference);
  let observer;
  if (runtime.IntersectionObserver) {
    autoplay.setPaused('offscreen', true);
    observer = new runtime.IntersectionObserver(entries => autoplay.setPaused('offscreen', !entries[0].isIntersecting), {threshold:.15});
    observer.observe(viewport);
  }
  let resizeObserver;
  if (runtime.ResizeObserver) {
    resizeObserver = new runtime.ResizeObserver(() => {instant(offset(cards[index])); autoplay.restart();});
    resizeObserver.observe(viewport);
  }
  syncVisibility(); syncPreference(); update(); autoplay.restart();
  return () => {
    autoplay.destroy(); runtime.clearTimeout(settleTimer);
    observer?.disconnect(); resizeObserver?.disconnect();
    cleanups.forEach(fn => fn()); clones.forEach(clone => clone.remove());dots.replaceChildren();
  };
}
