// The first screen is revealed only after the essential assets have settled.
// On a bad connection, a bounded wait preserves access to the portfolio.
(() => {
  const overlay = document.getElementById('home-loading');
  const root = document.getElementById('root');
  if (!overlay || !root) return;
  const counter = overlay.querySelector('[data-loading-count]');
  const previous = overlay.querySelector('[data-loading-previous]');
  const connection = navigator.connection;
  const weak = connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType || '') || (connection?.downlink > 0 && connection.downlink < 2) || connection?.rtt > 350;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const limited = weak || matchMedia('(hover:none)').matches || reduced;
  const controller = new AbortController();
  let finished = false, completed = 0, total = 1, failed = false;
  let displayed = 0, target = 0, rollTimer = 0, outgoingAnimation, incomingAnimation;
  const start = performance.now();
  const watchdog = setTimeout(() => reveal(true), weak ? 8500 : 14000);
  const urls = new Set();
  function paint(number) {
    if (number === displayed) return;
    const old = String(displayed).padStart(2, '0');
    displayed = number;
    if (!reduced && previous?.animate && counter.animate) {
      outgoingAnimation?.cancel(); incomingAnimation?.cancel();
      previous.textContent = old;
      const timing = {duration:120,easing:'cubic-bezier(.25,.65,.35,1)'};
      outgoingAnimation = previous.animate([{transform:'translateY(0)',visibility:'visible'},{transform:'translateY(-100%)',visibility:'visible'}],timing);
      incomingAnimation = counter.animate([{transform:'translateY(100%)'},{transform:'translateY(0)'}],timing);
    }
    counter.textContent = String(number).padStart(2, '0');
    overlay.setAttribute('aria-valuenow', String(number));
  }
  function roll() {
    rollTimer = 0;
    if (displayed >= target) return;
    // Smooth toward measured progress only; never advance beyond an asset milestone.
    paint(reduced ? target : Math.min(target, displayed + Math.max(1, Math.ceil((target - displayed) * .42))));
    if (displayed < target) rollTimer = setTimeout(roll, 125);
  }
  function progress(ok = true) {
    if (!ok) {failed = true; return;}
    if (finished) return;
    completed++;
    target = Math.min(99, Math.round(completed / total * 100));
    if (!rollTimer) roll();
  }
  function reveal(fallback = false) {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    if (fallback) controller.abort();
    // 100 is reserved for genuine completion. A timeout releases at its last progress.
    // A hot-cache visit has only a brief rolling sequence; weak networks never wait for it.
    const delay = reduced || fallback ? 0 : Math.max(0, 750 - (performance.now() - start));
    setTimeout(() => {
      clearTimeout(rollTimer);
      paint(fallback ? target : 100);
      setTimeout(() => {
        overlay.classList.add('is-exiting');
        setTimeout(() => {
          overlay.classList.add('is-done');
          document.documentElement.removeAttribute('data-home-loading');
          root.inert = false;
          window.__homeLoadingActive = false;
          window.dispatchEvent(new Event('home:ready'));
          setTimeout(() => overlay.remove(), reduced ? 0 : 480);
        }, reduced || fallback ? 0 : 180);
      }, reduced || fallback ? 0 : 130);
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
