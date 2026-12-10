// Every entrance can replay. Content is never left hidden between entrances.
export function initScrollMotion(root = document, runtime = window) {
  const preference = runtime.matchMedia('(prefers-reduced-motion: reduce)');
  const targets = [...root.querySelectorAll('.reveal, .review, .footer-cta > div, .footer-grid > div')];
  const animations = new Map();
  let observer;

  function stop() {
    observer?.disconnect();
    for (const animation of animations.values()) animation.cancel();
    animations.clear();
    for (const target of targets) target.classList.add('visible');
  }

  function start() {
    stop();
    if (preference.matches || !runtime.IntersectionObserver) return;
    observer = new runtime.IntersectionObserver(entries => {
      for (const entry of entries) {
        const target = entry.target;
        if (!entry.isIntersecting) {
          // Reset only after leaving the physical viewport, not at a percentage
          // threshold. This prevents flickering while a large image is in view.
          if (entry.boundingClientRect.bottom <= 0 || entry.boundingClientRect.top >= runtime.innerHeight) {
            animations.get(target)?.cancel();
            animations.delete(target);
            target.classList.remove('motion-entered');
          }
          continue;
        }
        if (target.classList.contains('motion-entered')) continue;
        target.classList.add('motion-entered');
        if (target.matches(':focus-within') || typeof target.animate !== 'function') continue;
        const image = target.matches('.photo');
        const distance = runtime.innerWidth <= 600 ? 14 : 24;
        const animation = target.animate([
          {opacity: .12, transform: `translate3d(0, ${distance}px, 0)`},
          {opacity: 1, transform: 'translate3d(0, 0, 0)'}
        ], {
          duration: image ? 850 : 650,
          easing: 'cubic-bezier(.22, 1, .36, 1)',
          fill: 'none'
        });
        animations.set(target, animation);
      }
    }, {threshold: 0});
    for (const target of targets) {
      target.classList.remove('motion-entered');
      observer.observe(target);
    }
  }

  start();
  preference.addEventListener('change', start);
  return () => {stop(); preference.removeEventListener('change', start);};
}
