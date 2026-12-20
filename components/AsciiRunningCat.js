/** A continuous ring field with silhouettes etched into the same character grid. */
(function () {
  'use strict';

  let gaitPromise;
  function loadGait() {
    if (!gaitPromise) {
      gaitPromise = fetch('assets/home/ascii-cat/gallop.json?v=1')
        .then(response => {
          if (!response.ok) throw new Error('Cat poses unavailable');
          return response.json();
        })
        .then(({ columns, rows, run, width, height }) => {
          const frames = run.map(encoded => Uint8Array.from(atob(encoded), char => char.charCodeAt(0)));
          // Crop every pose to the same union of bounds, so the gait stays centered.
          let left = columns, right = 0, top = rows, bottom = 0;
          for (const frame of frames) {
            frame.forEach((value, i) => {
              if ((value >> 4) < 5) return;
              const x = i % columns, y = Math.floor(i / columns);
              left = Math.min(left, x); right = Math.max(right, x);
              top = Math.min(top, y); bottom = Math.max(bottom, y);
            });
          }
          const croppedColumns = right - left + 1, croppedRows = bottom - top + 1;
          return frames.map(frame => {
            const values = new Uint8Array(croppedColumns * croppedRows);
            for (let y = 0; y < croppedRows; y++) {
              const offset = (top + y) * columns + left;
              values.set(frame.subarray(offset, offset + croppedColumns), y * croppedColumns);
            }
            return { columns: croppedColumns, rows: croppedRows, values,
              ratio: (width * croppedColumns / columns) / (height * croppedRows / rows) };
          });
        })
        .catch(() => { gaitPromise = null; return null; });
    }
    return gaitPromise;
  }

  // Preserve the original eye and cup illustrations, including their internal holes.
  function staticMask(text) {
    const lines = text.split('\n');
    let left = Infinity, right = 0, top = Infinity, bottom = 0;
    lines.forEach((line, y) => Array.from(line).forEach((glyph, x) => {
      if (glyph === ' ') return;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }));
    const columns = right - left + 1, rows = bottom - top + 1;
    const values = new Float32Array(columns * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
      const glyph = lines[top + y]?.[left + x] || ' ';
      values[y * columns + x] = glyph === ' ' ? 0 : glyph === '.' ? .45 : .94;
    }
    return { columns, rows, ratio: columns / rows * .5, values };
  }

  function sample(mask, u, v) {
    if (u < 0 || u >= 1 || v < 0 || v >= 1) return 0;
    return mask.values[Math.floor(v * mask.rows) * mask.columns + Math.floor(u * mask.columns)];
  }

  window.createAsciiInterestField = function (canvas) {
    const host = canvas.parentElement;
    const context = canvas.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const masks = {
      cat: staticMask(window.HERO_ASCII_ART.cat),
      eye: staticMask(window.HERO_ASCII_ART.eye),
      coffee: staticMask(window.HERO_ASCII_ART.coffee)
    };
    const sequence = ['cat', 'eye', 'coffee'];
    const sceneDuration = 4500;
    let override = null, displayed = null, gait = null, disposed = false, visible = false;
    let frame = 0, lastPaint = -Infinity, lastTick = null, playTime = 0, waveTime = 0;
    let width = 0, height = 0, cell = 8, columns = 0, rows = 0;
    let field = [], coverage, detail, previousCoverage, previousDetail, transitionTime = 0, ink = '#181818';

    function measure() {
      width = host.clientWidth; height = host.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.ceil(width * dpr); canvas.height = Math.ceil(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = width < 640 ? 5.8 : 8.6;
      columns = Math.ceil(width / cell); rows = Math.ceil(height / cell);
      coverage = new Float32Array(columns * rows);
      detail = new Float32Array(columns * rows);
      previousCoverage = null;
      previousDetail = null;
      // A stable field avoids flicker while the running pose changes.
      field = Array.from({ length: columns * rows }, (_, index) => {
        const x = index % columns, y = Math.floor(index / columns);
        const value = Math.sin(x * 127.1 + y * 311.7 + 73.7) * 43758.5453;
        const grain = value - Math.floor(value);
        // Grow the individual marks from nothing at the top to full size below.
        const growth = Math.min(1, y * cell / (height * .6));
        return { x: (x + .5) * cell, y: (y + .5) * cell, grain, column: x, row: y,
          size: Math.pow(growth, .8), opacity: growth * (2 - growth) };
      });
      ink = getComputedStyle(host).getPropertyValue('--color-fg').trim() || getComputedStyle(host).color;
      paint();
    }

    function maskAt(scene, elapsed) {
      if (scene !== 'cat' || !gait) return masks[scene];
      const index = motion.matches ? 2 : Math.floor(elapsed / 85) % gait.length;
      host.dataset.catPose = String(index);
      return gait[index];
    }

    function paint() {
      if (!width || !height) return;
      const scene = override || sequence[motion.matches ? 0 : Math.floor(playTime / sceneDuration) % sequence.length];
      if (scene !== displayed) {
        if (displayed && !motion.matches) {
          previousCoverage = coverage.slice();
          previousDetail = detail.slice();
          transitionTime = waveTime;
        }
        displayed = scene;
        host.dataset.interest = scene;
        if (scene !== 'cat') delete host.dataset.catPose;
      }
      const elapsed = override ? playTime : playTime % sceneDuration;
      const mask = maskAt(scene, elapsed);
      const runningMask = scene === 'cat' && Boolean(gait);
      coverage.fill(0);
      detail.fill(0);
      if (mask) {
        const shapeWidth = Math.min(width * .86, height * .76 * mask.ratio, 780);
        const shapeHeight = shapeWidth / mask.ratio;
        const left = (width - shapeWidth) / 2, top = (height - shapeHeight) / 2;
        const sampleStep = cell * .25;
        field.forEach(({ x, y }, i) => {
          if (x < left - cell || x > left + shapeWidth + cell || y < top - cell || y > top + shapeHeight + cell) return;
          let value = 0, tone = 0;
          for (const dy of [-sampleStep, sampleStep]) for (const dx of [-sampleStep, sampleStep]) {
            const n = sample(mask, (x + dx - left) / shapeWidth, (y + dy - top) / shapeHeight);
            value += runningMask ? (n >> 4) / 15 : n;
            if (runningMask) tone += (n & 15) / 15;
          }
          coverage[i] = value / 4;
          detail[i] = tone / 4;
        });
      }
      context.clearRect(0, 0, width, height);
      context.strokeStyle = ink; context.fillStyle = ink;
      context.lineCap = 'round';
      const time = motion.matches ? 0 : waveTime / 1000;
      const transition = previousCoverage ? Math.min(1, (waveTime - transitionTime) / 440) : 1;
      if (transition === 1) { previousCoverage = null; previousDetail = null; }
      for (let i = 0; i < field.length; i++) {
        const { x, y, grain, column, row, size, opacity } = field[i];
        if (size === 0) continue;
        const markSize = cell * size;
        // Two traveling waves create a continuous flow across the entire panel.
        const horizontal = column * .115 + Math.sin(row * .145 + time * .7) * 1.9 - time * 1.55;
        const vertical = row * .19 - column * .055 + time * 1.1;
        const wave = (Math.sin(horizontal) + Math.cos(vertical) + 2) / 4;
        const px = x + Math.sin(vertical) * cell * .22;
        const py = y + Math.sin(horizontal) * cell * .29;
        // Dissolve between subjects using the same grid, keeping the wave field continuous.
        const weight = Math.max(0, Math.min(1, (transition - grain * .55) / .45));
        const value = previousCoverage ? previousCoverage[i] * (1 - weight) + coverage[i] * weight : coverage[i];
        const tone = previousDetail ? previousDetail[i] * (1 - weight) + detail[i] * weight : detail[i];
        const edge = value > .12 && value < .73;
        const hollow = value >= .73;
        const dot = hollow || (!edge && grain > .88);
        context.lineWidth = markSize * .105;
        context.beginPath();
        if (edge) {
          context.globalAlpha = .84 * opacity;
          const r = markSize * .23;
          context.moveTo(px - r, py - r); context.lineTo(px + r, py + r);
          context.moveTo(px + r, py - r); context.lineTo(px - r, py + r);
          context.stroke();
        } else if (dot) {
          context.globalAlpha = (hollow ? .09 + grain * .09 + (runningMask ? (1 - tone) * .22 : 0) : .22 + wave * .24) * opacity;
          context.arc(px, py, markSize * (hollow ? .09 : .08 + wave * .055), 0, Math.PI * 2);
          context.fill();
        } else {
          context.globalAlpha = (.32 + wave * .53 + grain * .10) * opacity;
          context.arc(px, py, markSize * (.16 + wave * .15), 0, Math.PI * 2);
          context.stroke();
        }
      }
      context.globalAlpha = 1;
    }

    function tick(now) {
      frame = 0;
      if (disposed || !visible || document.hidden || motion.matches) return;
      if (lastTick !== null) {
        const delta = Math.min(100, now - lastTick);
        playTime += delta;
        waveTime += delta;
      }
      lastTick = now;
      if (now - lastPaint >= 32) { paint(); lastPaint = now; }
      frame = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(frame); frame = 0;
      lastTick = null; lastPaint = -Infinity;
      if (motion.matches) { previousCoverage = null; previousDetail = null; }
      ink = getComputedStyle(host).getPropertyValue('--color-fg').trim() || getComputedStyle(host).color;
      paint();
      if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
    }
    function setActive(next) {
      if (next !== override) { override = next; playTime = 0; }
      refresh();
    }
    const resize = new ResizeObserver(measure);
    resize.observe(host);
    const intersection = new IntersectionObserver(entries => {
      const inView = entries[0].intersectionRatio >= .2;
      if (inView && !visible && !override) playTime = 0;
      visible = inView;
      refresh();
    }, { threshold: .2 });
    intersection.observe(host);
    motion.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    measure();
    loadGait().then(data => { if (!disposed) { gait = data; refresh(); } });
    return { setActive, refresh, destroy() {
      disposed = true; cancelAnimationFrame(frame); resize.disconnect(); intersection.disconnect();
      motion.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
    } };
  };
})();
