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

  // The static cat remains available while the gallop frames load.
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

  // Rasterize the moving silhouettes into the same grid used by the cat.
  function animatedMask(scene, time, canvas) {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.scale(w / 160, h / 120);
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#fff';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (scene === 'eye') {
      // Three-quarter underside view, traced against the supplied passenger jet reference.
      ctx.translate(80 + 2 * Math.sin(time * .8),60 + 2 * Math.sin(time * 1.1));
      ctx.rotate(.018 * Math.sin(time * .9));
      ctx.translate(-80,-60);
      const shapes = [
        // Swept main wings, broad on the near side and foreshortened on the far side.
        'M103 55 L87 57 L66 46 L37 31 L9 18 L3 19 L0 15 L11 13 L59 30 L95 43 L111 48 Z',
        'M86 53 L113 53 L109 70 L101 89 L98 105 L94 110 L91 108 L87 85 L80 66 Z',
        // Rear stabilizers and vertical tail.
        'M43 76 L25 48 L19 46 L16 47 L23 69 L23 83 Z',
        'M42 78 L10 61 Q3 58 0 62 L0 66 L23 85 L34 87 Z',
        'M29 81 L34 97 L38 100 L44 96 L45 78 Z',
        // Long rounded double-deck fuselage, rising diagonally towards the nose.
        'M20 82 C40 71 81 52 118 33 C134 25 146 25 153 30 C158 33 158 37 153 40 C121 59 82 76 43 83 L20 86 Z',
        // Four separated nacelles under the wings.
        'M49 28 C52 26 59 23 62 25 C66 28 65 34 62 37 L53 40 L48 36 Z',
        'M77 39 C81 36 88 34 91 37 C94 40 92 46 89 48 L80 50 L76 46 Z',
        'M101 65 L111 68 C116 66 120 66 123 69 C126 73 124 77 121 80 L110 83 L104 78 Z',
        'M98 82 L109 86 C113 83 117 84 120 87 C123 91 121 96 118 98 L107 101 L101 96 Z'
      ];
      for (const shape of shapes) ctx.fill(new Path2D(shape));
      // Engine intakes and cockpit openings remain legible in the dot mask.
      ctx.save();ctx.globalCompositeOperation='destination-out';
      for(const [x,y] of [[62,30],[90,41],[122,72],[119,90]]){
        ctx.beginPath();ctx.ellipse(x,y,1.6,3.2,-.35,0,Math.PI*2);ctx.fill();
      }
      ctx.fill(new Path2D('M144 29 L148 29 L150 31 L144 31 Z'));
      ctx.restore();
    } else {
      const cup = new Path2D('M38 52 H112 V83 Q112 103 91 106 H59 Q38 103 38 83 Z');
      ctx.fill(cup);
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(110, 60); ctx.bezierCurveTo(145, 57, 144, 94, 110, 94); ctx.stroke();
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(30, 113); ctx.lineTo(120, 113); ctx.stroke();
      // Three wisps rise, bend, and fade with staggered phases.
      for (let i = 0; i < 3; i++) {
        const progress = (time * .64 + i / 3) % 1;
        const x = 57 + i * 19;
        const y = 48 - progress * 33;
        ctx.globalAlpha = .48 + Math.sin(progress * Math.PI) * .52;
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x - 12, y - 8, x + 12, y - 14, x + 2, y - 24);
        ctx.stroke();
      }
    }
    ctx.restore();
    const pixels = ctx.getImageData(0, 0, w, h).data;
    const values = new Float32Array(w * h);
    for (let i = 0; i < values.length; i++) values[i] = pixels[i * 4 + 3] / 255;
    return { columns: w, rows: h, ratio: w / h, values };
  }

  window.createAsciiInterestField = function (canvas, onSceneChange) {
    const host = canvas.parentElement;
    const context = canvas.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const catMask = staticMask(window.HERO_ASCII_ART.cat);
    const silhouetteCanvas = document.createElement('canvas');
    silhouetteCanvas.width = 160;
    silhouetteCanvas.height = 120;
    const sequence = ['cat', 'eye', 'coffee'];
    const sceneDuration = 4500;
    let override = null, displayed = null, gait = null, disposed = false, visible = false;
    let frame = 0, lastPaint = -Infinity, lastTick = null, playTime = 0, fieldTime = 0;
    let pointer = null;
    let width = 0, height = 0, cell = 8, columns = 0, rows = 0;
    let displayScale = 1;
    let field = [], coverage, detail, previousCoverage, previousDetail, transitionTime = 0, ink = '#181818';

    function measure() {
      width = host.clientWidth; height = host.clientHeight;
      if (!width || !height) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.ceil(width * dpr); canvas.height = Math.ceil(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      displayScale = width >= 1800 ? Math.max(1, Math.min(2.4, height / 450)) : 1;
      cell = (width < 640 ? 5.8 : 8.6) * displayScale;
      columns = Math.ceil(width / cell); rows = Math.ceil(height / cell);
      coverage = new Float32Array(columns * rows);
      detail = new Float32Array(columns * rows);
      previousCoverage = null;
      previousDetail = null;
      // Each cell keeps its own rhythm across poses and subject transitions.
      field = Array.from({ length: columns * rows }, (_, index) => {
        const x = index % columns, y = Math.floor(index / columns);
        const value = Math.sin(x * 127.1 + y * 311.7 + 73.7) * 43758.5453;
        const grain = value - Math.floor(value);
        // Grow the individual marks from nothing at the top to full size below.
        const growth = 1;
        return { x: (x + .5) * cell, y: (y + .5) * cell, grain,
          phase: (value * 13.37 % 1) * Math.PI * 2, speed: 3.8 + grain * 5.4,
          dx: 0, dy: 0, vx: 0, vy: 0,
          size: Math.pow(growth, .8), opacity: growth * (2 - growth) };
      });
      ink = getComputedStyle(host).getPropertyValue('--color-fg').trim() || getComputedStyle(host).color;
      paint();
    }

    function maskAt(scene, elapsed) {
      if (scene !== 'cat') return animatedMask(scene, motion.matches ? .8 : elapsed / 1000, silhouetteCanvas);
      if (!gait) return catMask;
      const index = motion.matches ? 2 : Math.floor(elapsed / 85) % gait.length;
      host.dataset.catPose = String(index);
      return gait[index];
    }

    function trackPointer(event) {
      if (!event.isPrimary || motion.matches) return;
      pointer = { x: event.clientX, y: event.clientY };
    }
    function clearPointer() { pointer = null; }

    function moveField(delta) {
      const rect = pointer && host.getBoundingClientRect();
      const radius = Math.min(180 * displayScale, Math.min(width, height) * .36);
      const centerX = pointer && pointer.x - rect.left;
      const centerY = pointer && pointer.y - rect.top;
      const steps = Math.ceil(delta / 12), dt = delta / steps / 1000;
      for (const point of field) {
        let tx = 0, ty = 0;
        if (pointer) {
          const x = point.x - centerX, y = point.y - centerY;
          const distanceSquared = x * x + y * y;
          const d = distanceSquared / (radius * radius);
          if (d < 1) {
            // Expand the area around the pointer without packing dots onto a ring.
            const core = radius * (.31 + .08 * point.grain);
            const distance = Math.sqrt(distanceSquared);
            const offset = Math.sqrt(distanceSquared + core * core * (1 - d) ** 3) - distance;
            tx = offset * (distance ? x / distance : Math.cos(point.phase));
            ty = offset * (distance ? y / distance : Math.sin(point.phase));
          }
        }
        if (!tx && !ty && !point.dx && !point.dy) continue;
        // Short integration steps keep the rebound stable on slower devices.
        for (let step = 0; step < steps; step++) {
          point.vx += ((tx - point.dx) * 540 - point.vx * 30) * dt;
          point.vy += ((ty - point.dy) * 540 - point.vy * 30) * dt;
          point.dx += point.vx * dt;
          point.dy += point.vy * dt;
        }
        if (!tx && !ty && Math.abs(point.dx) + Math.abs(point.dy) < .04 &&
            Math.abs(point.vx) + Math.abs(point.vy) < 1) {
          point.dx = point.dy = point.vx = point.vy = 0;
        }
      }
    }

    function paint() {
      if (!width || !height) return;
      const scene = override || sequence[motion.matches ? 0 : Math.floor(playTime / sceneDuration) % sequence.length];
      if (scene !== displayed) {
        if (displayed && !motion.matches) {
          previousCoverage = coverage.slice();
          previousDetail = detail.slice();
          transitionTime = fieldTime;
        }
        displayed = scene;
        host.dataset.interest = scene;
        onSceneChange?.(scene);
        if (scene !== 'cat') delete host.dataset.catPose;
      }
      const mask = maskAt(scene, fieldTime);
      const runningMask = scene === 'cat' && Boolean(gait);
      coverage.fill(0);
      detail.fill(0);
      if (mask) {
        const shapeWidth = Math.min(width * .72, height * .59 * mask.ratio, 620 * displayScale);
        const shapeHeight = shapeWidth / mask.ratio;
        const left = (width - shapeWidth) / 2, top = Math.max(cell * 3, (height - shapeHeight) / 2 - height * .065 + (scene === 'cat' ? height * .025 : 0));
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
      const time = motion.matches ? 0 : fieldTime / 1000;
      const transition = previousCoverage ? Math.min(1, (fieldTime - transitionTime) / 440) : 1;
      if (transition === 1) { previousCoverage = null; previousDetail = null; }
      for (let i = 0; i < field.length; i++) {
        const { x, y, grain, phase, speed, dx, dy, size, opacity } = field[i];
        if (size === 0) continue;
        const markSize = cell * size;
        // Twinkle in place with no shared direction or full-panel flashes.
        const pulse = .5 - .5 * Math.sin(phase + time * speed);
        const light = pulse * pulse;
        const px = x + dx, py = y + dy;
        const weight = Math.max(0, Math.min(1, (transition - grain * .55) / .45));
        const value = previousCoverage ? previousCoverage[i] * (1 - weight) + coverage[i] * weight : coverage[i];
        const tone = previousDetail ? previousDetail[i] * (1 - weight) + detail[i] * weight : detail[i];
        if(value<.16){
          context.globalAlpha=(.23+light*.23)*opacity;
          context.lineWidth=markSize*.075;
          context.beginPath();
          context.arc(px,py,markSize*(.075+.035*pulse),0,Math.PI*2);
          if(grain>.6) context.fill();else context.stroke();
          continue;
        }
        context.globalAlpha=(.45+light*.5)*Math.min(1,value*2)*opacity;
        context.lineWidth=markSize*.11;
        context.beginPath();
        const radius=markSize*(.09+.23*(1-pulse));
        if(grain>.82){
          context.moveTo(px-radius,py);context.lineTo(px+radius,py);
          context.moveTo(px,py-radius);context.lineTo(px,py+radius);context.stroke();
        }else if(grain>.55){
          context.arc(px,py,radius*.68,0,Math.PI*2);context.fill();
        }else{
          context.arc(px,py,radius,0,Math.PI*2);context.stroke();
        }
      }
      context.globalAlpha = 1;
    }

    function tick(now) {
      frame = 0;
      if (disposed || !visible || document.hidden || motion.matches) return;
      if (lastTick !== null) {
        const delta = Math.min(100, now - lastTick);
        if (!override) playTime += delta;
        fieldTime += delta;
      }
      lastTick = now;
      if (now - lastPaint >= 32) {
        if (Number.isFinite(lastPaint)) moveField(Math.min(100, now - lastPaint));
        paint(); lastPaint = now;
      }
      frame = requestAnimationFrame(tick);
    }
    function refresh() {
      cancelAnimationFrame(frame); frame = 0;
      lastTick = null; lastPaint = -Infinity;
      if (motion.matches) { previousCoverage = null; previousDetail = null; }
      if (!visible || document.hidden || motion.matches) {
        clearPointer();
        for (const point of field) point.dx = point.dy = point.vx = point.vy = 0;
      }
      ink = getComputedStyle(host).getPropertyValue('--color-fg').trim() || getComputedStyle(host).color;
      paint();
      if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
    }
    function setActive(next) {
      // Resume the carousel from the last manual selection.
      if (next && next !== override) playTime = sequence.indexOf(next) * sceneDuration;
      override = next;
      refresh();
    }
    const events = new AbortController();
    const options = { passive: true, signal: events.signal };
    host.addEventListener('pointerenter', trackPointer, options);
    host.addEventListener('pointermove', trackPointer, options);
    host.addEventListener('pointerleave', clearPointer, options);
    host.addEventListener('pointercancel', clearPointer, options);
    window.addEventListener('blur', clearPointer, options);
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
      events.abort();
      motion.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
    } };
  };
})();
