// Build-only progressive enhancement. No case scripts are executed, no
// navigation is intercepted, and no media quality or interaction is changed.
(() => {
  const manifest = /* BUILD_MANIFEST */ null;
  if (!manifest || !window.fetch || !window.AbortController || !window.performance) return;
  const network = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const backgroundLimit = 512 * 1024;
  const totalLimit = 2 * 1024 * 1024;
  const fetched = new Set();
  const attempted = new Map();
  let spent = 0, backgroundSpent = 0, running = null, ready = false;
  let hover = null, hoverTimer = null, timer = null, idleHandle = null;
  let lastScroll = -Infinity, leaving = false;

  function tier() {
    if (!navigator.onLine || network?.saveData || /^(slow-2g|2g)$/.test(network?.effectiveType || '') ||
        (network?.downlink > 0 && network.downlink < 0.7)) return 'off';
    if (!network || network.effectiveType === '3g' || network.rtt > 350 ||
        (network.downlink > 0 && network.downlink < 2)) return 'limited';
    return 'fast';
  }
  function casePath(link) {
    if (!link) return null;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return null;
    const key = url.pathname.endsWith('.html') ? url.pathname : url.pathname + '.html';
    return Object.hasOwn(manifest, key) ? key : null;
  }
  function visible(link) {
    const rect = link.getBoundingClientRect();
    const rail = link.closest('.discovery-rail')?.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0 &&
      Math.min(rect.right, innerWidth, rail?.right ?? Infinity) > Math.max(rect.left, 0, rail?.left ?? 0) &&
      Math.min(rect.bottom, innerHeight, rail?.bottom ?? Infinity) > Math.max(rect.top, 0, rail?.top ?? 0);
  }
  function homeBusy() {
    if (window.__homeLoadingActive || performance.now() - lastScroll < 450) return true;
    const activePreview = document.querySelector?.("#case-gallery a.work-card:hover video[data-home-preview-src], #case-gallery a.work-card:focus-visible video[data-home-preview-src]");
    if (activePreview && activePreview.dataset.previewReady !== "true") return true;
    for (const img of document.images) {
      if (!img.complete && visible(img)) return true;
    }
    // Allow late-rendered homepage images and content requests to settle.
    return performance.getEntriesByType('resource').some(entry =>
      entry.initiatorType !== 'fetch' && performance.now() - entry.responseEnd < 500);
  }
  function cancel() {
    if (running) running.controller.abort();
  }
  function schedule(delay = 320) {
    if (timer !== null || idleHandle !== null || !ready || leaving || document.hidden || tier() === 'off') return;
    timer = setTimeout(() => {
      timer = null;
      if (window.requestIdleCallback) {
        idleHandle = requestIdleCallback(deadline => {
          idleHandle = null;
          if (deadline.timeRemaining() < 4) return schedule(500);
          pump();
        });
      } else pump();
    }, delay);
  }
  function nextTask() {
    const mode = tier();
    if (mode === 'off' || (mode === 'limited' && !hover)) return null;
    const cards = [...document.querySelectorAll('#case-gallery a.work-card')];
    // Only background-warm currently visible cards. Hover/focus is explicit intent.
    const visiblePaths = [...new Set(cards.filter(visible).map(casePath).filter(Boolean))];
    const paths = hover ? [hover] : visiblePaths.length ? visiblePaths : [...new Set(cards.map(casePath).filter(Boolean))].slice(0, 2);
    const observed = new Set(performance.getEntriesByType('resource').filter(e => e.initiatorType !== 'fetch').map(e => e.name));
    // Start every candidate's document before warming shared code.
    const jobs = paths.flatMap(key => (manifest[key] || []).map(item => ({key, item})));
    if (!hover) jobs.sort((a,b) => Number(b.item.kind === 'document') - Number(a.item.kind === 'document'));
    for (const {key, item} of jobs) {
        if (mode === 'limited' && item.kind !== 'document') continue;
        // Background work warms HTML and essential code; images only on intent.
        if (!hover && item.kind === 'image') continue;
        const url = new URL(item.url, location.href).href;
        if (fetched.has(url) || observed.has(url) || (attempted.get(url) || 0) >= (hover ? 2 : 1)) continue;
        if (spent + item.bytes > totalLimit || (!hover && backgroundSpent + item.bytes > backgroundLimit)) continue;
        return { key, item, url, intent: Boolean(hover) };
    }
    return null;
  }
  async function pump() {
    if (!ready || leaving || document.hidden || running || tier() === 'off') return;
    if (homeBusy()) return schedule(600);
    const task = nextTask();
    if (!task) return;
    const controller = new AbortController();
    running = { ...task, controller };
    // Count attempted bytes, including cancelled requests, to bound network use.
    spent += task.item.bytes;
    if (!task.intent) backgroundSpent += task.item.bytes;
    const timeout = setTimeout(() => controller.abort(), 6500);
    attempted.set(task.url, (attempted.get(task.url) || 0) + 1);
    try {
      const response = await fetch(task.url, { signal: controller.signal, priority: 'low',
        credentials: 'same-origin', cache: 'default' });
      if (response.ok) {
        await response.arrayBuffer(); // Complete the transfer into the HTTP cache.
        fetched.add(task.url);
      }
    } catch (_) {
      // A failed/slow speculative request never blocks the actual navigation.
    } finally {
      clearTimeout(timeout);
      running = null;
      schedule(hover ? 80 : 350);
    }
  }
  function target(event) { return event.target?.closest?.('#case-gallery a.work-card'); }
  function intent(event) {
    if (event.type === 'pointerover' && event.pointerType === 'touch') return;
    const link = target(event);
    const key = casePath(link);
    if (!key || link.contains(event.relatedTarget)) return;
    clearTimeout(hoverTimer);
    if (running && running.key !== key) cancel();
    hoverTimer = setTimeout(() => {
      hover = key;
      if (running && running.key !== key) cancel();
      schedule(0);
    }, 900);
  }
  function unintent(event) {
    const link = target(event);
    if (!link || link.contains(event.relatedTarget)) return;
    clearTimeout(hoverTimer);
    if (hover === casePath(link)) {
      hover = null;
      if (running?.intent) cancel();
    }
    schedule();
  }
  document.addEventListener('pointerover', intent, { passive: true });
  document.addEventListener('pointerout', unintent, { passive: true });
  document.addEventListener('focusin', intent);
  document.addEventListener('focusout', unintent);
  document.addEventListener('scroll', () => {
    lastScroll = performance.now();
    if (!hover) cancel();
    schedule(650);
  }, { capture: true, passive: true });
  window.addEventListener('pagehide', () => { leaving = true; cancel(); });
  window.addEventListener('pageshow', () => { leaving = false; schedule(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); else schedule(); });
  network?.addEventListener?.('change', () => { cancel(); schedule(); });
  window.addEventListener('online', () => schedule());
  window.addEventListener('offline', cancel);
  // Wait for all initial page resources, the first paint, and a quiet interval.
  const start = () => setTimeout(() => { ready = true; schedule(0); }, 4000);
  if (window.__homeLoadingActive) window.addEventListener('home:ready',start,{once:true});
  else if (document.readyState === 'complete') start();
  else window.addEventListener('load',start,{once:true});
})();
