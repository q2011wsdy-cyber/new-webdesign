// Use the page backdrop for mixed content. Image cards already draw their own glass lens.
(() => {
  const enabled = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (!enabled.matches) return;

  const diameter = 172;
  const map = document.createElement('canvas');
  map.width = map.height = diameter;
  const context = map.getContext('2d');
  const pixels = context.createImageData(diameter, diameter);
  for (let y = 0; y < diameter; y++) {
    for (let x = 0; x < diameter; x++) {
      const dx = x + 0.5 - diameter / 2;
      const dy = y + 0.5 - diameter / 2;
      const radius = Math.min(1, Math.hypot(dx, dy) / (diameter / 2));
      const bend = 0.10 + 0.18 * Math.pow(radius, 4);
      const i = 4 * (y * diameter + x);
      pixels.data[i] = 128 - dx * bend * 4;
      pixels.data[i + 1] = 128 - dy * bend * 4;
      pixels.data[i + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  const filters = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  filters.setAttribute('width', '0');
  filters.setAttribute('height', '0');
  filters.style.position = 'absolute';
  filters.innerHTML = '<defs><filter id="freight-refraction" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage width="172" height="172" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="64" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
  filters.querySelector('feImage').setAttribute('href', map.toDataURL());
  const lens = document.createElement('div');
  lens.className = 'freight-content-lens';
  lens.setAttribute('aria-hidden', 'true');
  document.body.append(filters, lens);

  const hide = () => { lens.hidden = true; };
  hide();
  function move(event, frame) {
    const target = frame || event.target;
    const main = target.closest('main');
    if (!enabled.matches || event.pointerType === 'touch' || !main ||
        target.closest('.case-media-frame')?.querySelector('.work-glass-lens')) {
      hide();
      return;
    }
    const rect = frame?.getBoundingClientRect();
    const x = event.clientX + (rect?.left || 0);
    const y = event.clientY + (rect?.top || 0);
    lens.style.transform = 'translate(' + (x - diameter / 2) + 'px,' + (y - diameter / 2) + 'px)';
    lens.hidden = false;
  }
  document.addEventListener('pointermove', event => move(event));
  // Pointer events in a same-origin interactive demo stay inside its document.
  document.addEventListener('load', event => {
    const frame = event.target;
    if (!frame.matches?.('.case-embedded-demo iframe')) return;
    frame.contentDocument?.addEventListener('pointermove', pointer => move(pointer, frame));
    frame.contentDocument?.addEventListener('pointerleave', hide);
  }, true);
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('scroll', hide, { passive: true });
  enabled.addEventListener('change', hide);
})();
