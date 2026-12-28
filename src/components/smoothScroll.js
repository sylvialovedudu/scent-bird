/* Scent Bird — Lenis-matched Window Smooth Scroll
   Exact damping matched to ambi.ai/zh-HK/features (Lenis lerp: 0.15, window scroll,
   no CSS scroll-behavior conflict, stops cleanly when settled). */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isTouch = matchMedia('(hover: none) and (pointer: coarse)').matches;

if (!reduce && !isTouch) {
  const LERP = 0.15;
  const DECAY = LERP * 60; // 9 s^-1 (~40.6% remaining per 100ms, ~750ms settle)

  let targetY = window.scrollY;
  let currentY = window.scrollY;
  let rafId = null;
  let lastTime = performance.now();
  let isProgrammatic = false;

  const getMaxScroll = () =>
    Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

  const hasScrollableParent = (el, deltaY) => {
    let node = el;
    while (node && node !== document.body && node !== document.documentElement) {
      const style = getComputedStyle(node);
      const oy = style.overflowY;
      if ((oy === 'auto' || oy === 'scroll') && node.scrollHeight > node.clientHeight) {
        const atTop = node.scrollTop <= 0 && deltaY < 0;
        const atBottom =
          node.scrollTop + node.clientHeight >= node.scrollHeight - 1 && deltaY > 0;
        if (!atTop && !atBottom) return true;
      }
      node = node.parentElement;
    }
    return false;
  };

  const normalizeDelta = (e) => {
    if (e.deltaMode === 1) return e.deltaY * 16;
    if (e.deltaMode === 2) return e.deltaY * window.innerHeight;
    return e.deltaY;
  };

  const applyScroll = (y) => {
    isProgrammatic = true;
    window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    isProgrammatic = false;
  };

  const tick = (now) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    currentY += (targetY - currentY) * (1 - Math.exp(-DECAY * dt));

    if (Math.abs(targetY - currentY) < 0.5) {
      currentY = targetY;
      applyScroll(currentY);
      rafId = null;
      return;
    }

    applyScroll(currentY);
    rafId = requestAnimationFrame(tick);
  };

  const startLoop = () => {
    if (rafId !== null) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  };

  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) return;
      const dy = normalizeDelta(e);
      if (dy === 0) return;
      if (hasScrollableParent(e.target, dy)) return;

      e.preventDefault();
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      targetY = Math.max(0, Math.min(getMaxScroll(), targetY + dy));
      startLoop();
    },
    { passive: false }
  );

  window.addEventListener(
    'scroll',
    () => {
      if (isProgrammatic) return;
      if (rafId === null) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', () => {
    const max = getMaxScroll();
    targetY = Math.min(targetY, max);
    currentY = Math.min(currentY, max);
  });
}
