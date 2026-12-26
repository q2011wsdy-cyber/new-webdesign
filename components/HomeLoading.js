// The first screen is revealed only after the essential assets have settled.
// On a bad connection, a bounded wait preserves access to the portfolio.
(() => {
  const overlay = document.getElementById('home-loading');
  const root = document.getElementById('root');
  if (!overlay || !root) return;
  const counter = overlay.querySelector('[data-loading-count]');
  const connection = navigator.connection;
  const weak = connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType || '') || (connection?.downlink > 0 && connection.downlink < 2) || connection?.rtt > 350;
  const limited = weak || matchMedia('(hover:none)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controller = new AbortController();
  let finished = false, completed = 0, total = 1, failed = false;
  const start = performance.now();
  const watchdog = setTimeout(() => reveal(true), weak ? 8500 : 14000);
  const urls = new Set();
  function progress(ok = true) {
    if (!ok) {failed = true; return;}
    if (finished) return;
    completed++;
    const number = Math.min(99, Math.round(completed / total * 100));
    counter.textContent = String(number).padStart(2, '0');
    overlay.setAttribute('aria-valuenow', String(number));
  }
  function reveal(fallback = false) {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    if (fallback) controller.abort();
    // 100 is reserved for genuine completion. A timeout releases at its last progress.
    if (!fallback) { counter.textContent = '100'; overlay.setAttribute('aria-valuenow','100'); }
    const delay = Math.max(0, 250 - (performance.now() - start));
    setTimeout(() => {
      overlay.classList.add('is-done');
      document.documentElement.removeAttribute('data-home-loading');
      root.inert = false;
      window.__homeLoadingActive = false;
      window.dispatchEvent(new Event('home:ready'));
      setTimeout(() => overlay.remove(), 420);
    }, delay);
  }
  function imageReady(img) {
    return (img.decode ? img.decode().catch(() => {}) : new Promise(resolve => {
      if (img.complete) return resolve();
      img.addEventListener('load', resolve, { once:true }); img.addEventListener('error', resolve, { once:true });
    })).then(()=>img.complete && img.naturalWidth > 0);
  }
  function videoReady(video) {
    // Preload into a small in-memory blob to avoid a second network round trip
    // on hover, including on browsers issuing MP4 byte-range requests.
    return fetch(video.dataset.homePreviewSrc, {signal:controller.signal, priority:'auto', credentials:'same-origin'})
      .then(response => { if (!response.ok) throw new Error('preview unavailable'); return response.blob(); })
      .then(blob => {
        if (finished || !video.isConnected || !blob.size) return false;
        const url = URL.createObjectURL(blob);
        urls.add(url);
        video.preload = 'auto';
        video.src = url;
        return new Promise(resolve => {
          if (video.readyState >= 2) return resolve(true);
          const done = () => { video.removeEventListener('loadeddata',done); video.removeEventListener('error',done); controller.signal.removeEventListener('abort',done); resolve(video.readyState >= 2); };
          video.addEventListener('loadeddata',done,{once:true});
          video.addEventListener('error',done,{once:true});
          controller.signal.addEventListener('abort',done,{once:true});
        });
      }).catch(() => false);
  }
  function waitForGallery() {
    return new Promise(resolve => {
      const ready = () => root.querySelector('#case-gallery .work-tile');
      if (ready()) return resolve();
      const observer = new MutationObserver(() => {if (ready()) {observer.disconnect(); resolve();}});
      observer.observe(root,{childList:true,subtree:true});
      controller.signal.addEventListener('abort',()=>{observer.disconnect();resolve();},{once:true});
    });
  }
  async function boot() {
    await waitForGallery();
    if (finished) return;
    // React owns the actual responsive image choice, so no oversized duplicate
    // is fetched by the loader. Both covers and SVG hover artwork are decoded.
    const images = [...root.querySelectorAll('#case-gallery img.work-upload-cover')];
    const other = [...root.querySelectorAll('.preview-first-screen img')].filter(img=>!images.includes(img));
    const videos = limited ? [] : [...root.querySelectorAll('video[data-home-preview-src]')];
    const fonts = document.fonts?.ready || Promise.resolve();
    total = images.length + other.length + videos.length + 1;
    await Promise.all([...images,...other].map(img=>imageReady(img).then(progress)).concat(Promise.resolve(fonts).then(()=>progress(true),()=>progress(false))));
    if (finished) return;
    await Promise.all(videos.map(video => videoReady(video).then(progress)));
    if (!finished) reveal(failed);
  }
  window.addEventListener('pagehide', event => { if (!event.persisted) for (const url of urls) URL.revokeObjectURL(url); });
  boot().catch(()=>reveal(true));
})();
