export function animateAboutCount(element, runtime = window) {
  const end = Number(element.dataset.aboutCount);
  let frame, start, cancelled = false;
  const step = time => {
    if (cancelled) return;
    start ??= time;
    const progress = Math.min(Math.max((time - start) / 1250, 0), 1);
    element.textContent = String(Math.round(end * (1 - (1 - progress) ** 3)));
    if (progress < 1) frame = runtime.requestAnimationFrame(step);
  };
  frame = runtime.requestAnimationFrame(step);
  return () => {cancelled = true; runtime.cancelAnimationFrame(frame); element.textContent = String(end);};
}

export function initAboutMotion(root = document, runtime = window) {
  const section = root.querySelector('.about');
  if (!section) return () => {};
  const preference = runtime.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [...section.querySelectorAll('[data-about-motion]')];
  const numbers = [...section.querySelectorAll('[data-about-count]')];
  const active = new Map(), counts = new Map(), entered = new Set();
  let observer, countObserver;
  const stop = () => {
    observer?.disconnect(); countObserver?.disconnect();
    active.forEach(animation => animation.cancel()); active.clear();
    counts.forEach(cancel => cancel()); counts.clear(); entered.clear();
    numbers.forEach(number => {number.textContent = number.dataset.aboutCount;});
  };
  const start = () => {
    stop();
    if (preference.matches || !runtime.IntersectionObserver) return;
    observer = new runtime.IntersectionObserver(entries => entries.forEach(entry => {
      const target = entry.target;
      if (!entry.isIntersecting) {
        if (entry.boundingClientRect.bottom <= 0 || entry.boundingClientRect.top >= runtime.innerHeight) {
          active.get(target)?.cancel(); active.delete(target); entered.delete(target);
        }
        return;
      }
      if (entered.has(target) || target.matches(':focus-within')) return;
      entered.add(target);
      const kind = target.dataset.aboutMotion;
      const subject = kind === 'mask' ? target.querySelector('.about-mask-text') : target;
      if (!subject?.animate) return;
      const frames = kind === 'mask' ? [{transform:'translateY(110%)'},{transform:'translateY(0)'}]
        : kind === 'line' ? [{transform:'scaleX(0)'},{transform:'scaleX(1)'}]
        : kind === 'vertical' ? [{transform:'scaleY(0)'},{transform:'scaleY(1)'}]
        : [{opacity:.2,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}];
      active.set(target,subject.animate(frames,{duration:kind === 'mask' ? 850 : 650,delay:Number(target.dataset.delay || 0),easing:'cubic-bezier(.22,1,.36,1)',fill:'backwards'}));
    }),{threshold:0});
    targets.forEach(target => observer.observe(target));
    countObserver = new runtime.IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        if (!counts.has(entry.target)) counts.set(entry.target,animateAboutCount(entry.target,runtime));
      } else {
        counts.get(entry.target)?.(); counts.delete(entry.target);
      }
    }),{threshold:.5});
    numbers.forEach(number => countObserver.observe(number));
  };
  start(); preference.addEventListener('change',start);
  return () => {stop();preference.removeEventListener('change',start);};
}
