// Keep published case assets on one revision and provide lightweight video previews.
(() => {
  const revision = 'huolala-media-4';
  const inlineMedia = JSON.parse(document.getElementById('huolala-pricing-media')?.textContent || '{}');
  const inlineKeys = {
    'af4706048535d642.webp': 'pricing',
    '1791269241908-df00b9d2.png': 'pricing',
    'emotional-scenarios.webp': 'scenarios',
    'bae9bdb770f4f46d.webp': 'detailOne',
    '1791270455033-d95dc5f2.png': 'detailOne',
    '2f210a6d3d6ba39e.webp': 'detailTwo',
    '1791270277320-5592b1c2.png': 'detailTwo',
  };
  const posters = {
    'snow': 'snow.webp',
    'rain': 'rain-poster.webp',
    'dust': 'dust-poster.webp',
    'particle-intensity': 'particle-intensity-poster.webp',
    'broadcast-motion': 'broadcast-motion-poster.webp',
    'waiting-experience': 'waiting-experience.webp',
    'ai-calling': 'ai-calling-poster.webp',
    'intent-phone': 'intent-phone-poster.webp',
    'phone-mockup': 'phone-mockup-poster.webp',
  };
  const originals = {
    'f6b4bfcc4396790d.webp': '1791271001619-dce58e53.png',
    '7a646ec2f9df095a.webp': '1791271001640-89b3272e.png',
    'af4706048535d642.webp': '1791269241908-df00b9d2.png',
    'bae9bdb770f4f46d.webp': '1791270455033-d95dc5f2.png',
    '2f210a6d3d6ba39e.webp': '1791270277320-5592b1c2.png',
  };
  const ratios = {
    'af4706048535d642.webp': '2400/1188',
    'emotional-scenarios.webp': '3600/1782',
    'bae9bdb770f4f46d.webp': '1175/1190',
    '2f210a6d3d6ba39e.webp': '1175/1190',
    'waiting-flow.webp': '1920/950',
  };
  const version = value => {
    if (typeof value !== 'string' || !value.startsWith('assets/')) return value;
    const [path, query] = value.split('?');
    const params = new URLSearchParams(query);
    params.set('v', revision);
    return `${path}?${params}`;
  };
  const mediaFields = new Set(['src', 'poster', 'fallbackSrc', 'phoneFrame', 'icon', 'scene', 'phone']);
  window.prepareHuolalaMedia = function prepare(value) {
    if (Array.isArray(value)) return value.map(prepare);
    if (!value || typeof value !== 'object') return value;
    const node = Object.fromEntries(Object.entries(value).map(([key, child]) => {
      if (mediaFields.has(key)) return [key, version(child)];
      if (key === 'srcSet' && typeof child === 'string') {
        return [key, child.split(',').map(part => {
          const [url, ...descriptor] = part.trim().split(/\s+/);
          return [version(url), ...descriptor].join(' ');
        }).join(', ')];
      }
      return [key, prepare(child)];
    }));
    if (typeof node.src === 'string') {
      const path = node.src.split('?')[0];
      const file = path.split('/').pop();
      if (path.endsWith('.mp4') && !node.poster && posters[file.slice(0, -4)]) {
        node.poster = version(path.slice(0, -file.length) + posters[file.slice(0, -4)]);
      }
      if (/\.(?:webp|jpe?g|png|svg)$/i.test(path)) {
        node.loading = node.loading || (node.fetchPriority === 'high' ? 'eager' : 'lazy');
        if (!node.aspectRatio && ratios[file]) node.aspectRatio = ratios[file];
        // Keep a cacheable URL on the image and reserve the embedded copy for errors.
        const inline = inlineMedia[inlineKeys[file]];
        if (inline) {
          node.fallbackSrc = inline;
          delete node.srcSet;
        }
      }
    }
    return node;
  };

  // Recheck decoded images on return, even when the browser emitted no error.
  window.observeHuolalaPricing = root => {
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || !target.complete || !target.decode || target.src.startsWith('data:')) continue;
        const src = target.src;
        const backup = inlineMedia[inlineKeys[src.split('?')[0].split('/').pop()]];
        if (!backup) continue;
        target.decode().catch(() => {
          if (target.isConnected && target.src === src) target.src = backup;
        });
      }
    }, { rootMargin: '240px' });
    root.querySelectorAll('#emotional-design img.case-media-content').forEach(image => observer.observe(image));
    return () => observer.disconnect();
  };

  // The story carousel already has its own retries. Recover the remaining local media.
  const retries = new WeakMap();
  document.addEventListener('error', event => {
    const element = event.target;
    if (!element.matches?.('main img, main video') || element.closest('.case-story-media')) return;
    const failed = element.src;
    if (!failed || !failed.startsWith(location.origin + '/assets/')) return;
    let state = retries.get(element);
    if (!state || state.expected !== failed) {
      state = { expected: failed, attempts: 0 };
      retries.set(element, state);
    }
    if (state.attempts >= 2) return;
    state.attempts++;
    const next = new URL(failed);
    const filename = next.pathname.split('/').pop();
    if (state.attempts === 2 && element.tagName === 'IMG' && originals[filename]) {
      next.pathname = '/assets/uploads/' + originals[filename];
    }
    next.searchParams.set('media_retry', `${Date.now()}-${state.attempts}`);
    setTimeout(() => {
      if (!element.isConnected || element.src !== failed) return;
      if (element.tagName === 'IMG') element.removeAttribute('srcset');
      element.src = next.href;
      state.expected = element.src;
      if (element.tagName === 'VIDEO' && (element.autoplay || element.classList.contains('is-visible'))) {
        element.play().catch(() => {});
      }
    }, 400 * state.attempts);
  }, true);
})();
