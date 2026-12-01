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
      const edge = Math.max(0, (radius - .64) / .36);
      const rim = edge * edge * (3 - 2 * edge);
      const bend = .10 + .18 * rim * rim;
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
  document.body.append(filters);
  let tile, animation = 0, previous = 0, x, y, radius, tx, ty, active;
  function animate(now) {
    animation = 0;
    const dt = Math.min((now - previous) / 1000, .05);
    previous = now;
    const follow = 1 - Math.exp(-dt / .14);
    x += (tx - x) * follow;
    y += (ty - y) * follow;
    const target = active ? Math.min(86, tile.clientWidth * .18) : 0;
    radius += (target - radius) * (1 - Math.exp(-dt / .09));
    lens.style.transform = 'translate(' + (x - 86) + 'px,' + (y - 86) + 'px) scale(' + radius / 86 + ')';
    if (Math.abs(radius - target) + Math.abs(x - tx) + Math.abs(y - ty) > .05) {
      animation = requestAnimationFrame(animate);
    } else if (!active) {
      lens.remove();
      tile = null;
    }
  }
  function schedule() {
    if (tile && !animation) {
      previous = performance.now();
      animation = requestAnimationFrame(animate);
    }
  }
  function leave() { active = false; schedule(); }
  function move(event, frame) {
    const next = (frame || event.target).closest('.case-embedded-demo, .case-intent-showcase');
    if (!enabled.matches || event.pointerType === 'touch' || !next) return leave();
    const bounds = next.getBoundingClientRect();
    const inner = frame?.getBoundingClientRect();
    tx = (event.clientX + (inner?.left || 0) - bounds.left) * next.clientWidth / bounds.width;
    ty = (event.clientY + (inner?.top || 0) - bounds.top) * next.clientHeight / bounds.height;
    if (tile !== next) {
      tile = next;
      tile.append(lens);
      x = tx; y = ty; radius = 0;
    }
    active = true;
    schedule();
  }
  document.addEventListener('pointermove', event => move(event));
  document.addEventListener('load', event => {
    const frame = event.target;
    if (!frame.matches?.('.case-embedded-demo iframe')) return;
    frame.contentDocument?.addEventListener('pointermove', event => move(event, frame));
    frame.contentDocument?.addEventListener('pointerleave', leave);
  }, true);
  document.documentElement.addEventListener('pointerleave', leave);
  window.addEventListener('blur', leave);
  window.addEventListener('scroll', leave, { passive: true });
  enabled.addEventListener('change', leave);
})();
