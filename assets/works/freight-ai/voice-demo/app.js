/* Native Figma layers stay separate from the shared animation clock. */
(() => {
  'use strict';
  const D = window.VOICE_DESIGN;
  const phone = document.querySelector('#phone');
  const preview = document.querySelector('.preview');
  const duration = 12000;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const special = new Set(['2379:16237', '2379:16245']);
  const assetPath = file => window.VOICE_ASSETS?.[file] || `assets/${file}`;
  const rgba = (c, opacity = 1) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${(c.a ?? 1) * opacity})`;
  const solid = p => p?.type === 'SOLID' ? rgba(p.color, p.opacity ?? 1) : 'transparent';

  function paint(p) {
    if (p.type === 'SOLID') return `linear-gradient(${solid(p)},${solid(p)})`;
    if (!p.gradientStops) return null;
    const stops = p.gradientStops.map(s => `${rgba(s.color, p.opacity ?? 1)} ${s.position * 100}%`).join(',');
    if (p.type === 'GRADIENT_RADIAL') return `radial-gradient(ellipse,${stops})`;
    const m = p.gradientTransform;
    const angle = m ? 90 - Math.atan2(-m[1][0], m[1][1]) * 180 / Math.PI : 90;
    return `linear-gradient(${angle}deg,${stops})`;
  }

  function font(el, f, size) {
    el.style.fontFamily = `"${f?.family || 'PingFang SC'}", "Microsoft YaHei", sans-serif`;
    const style = f?.style || 'Regular';
    el.style.fontWeight = /Black/.test(style) ? 900 : /Semi/.test(style) ? 600 : /Bold/.test(style) ? 700 : /Medium/.test(style) ? 500 : /Light/.test(style) ? 300 : 400;
    el.style.fontStyle = /Italic/.test(style) ? 'italic' : 'normal';
    if (size) el.style.fontSize = `${size}px`;
  }

  function setBounds(el, b, origin = [0, 0]) {
    Object.assign(el.style, { left: `${b[0] - origin[0]}px`, top: `${b[1] - origin[1]}px`, width: `${b[2]}px`, height: `${b[3]}px` });
  }

  function render(n, origin = [0, 0]) {
    if (special.has(n.id)) return n.id === '2379:16237' ? backdrop() : waveform();
    const el = document.createElement(n.asset || n.image ? 'img' : n.text !== undefined ? 'p' : 'div');
    el.className = `node node--${n.asset ? 'asset' : n.image ? 'image' : n.text !== undefined ? 'text' : n.t.toLowerCase()}`;
    el.dataset.nodeId = D.map[n.id] || n.id;
    el.dataset.sourceNodeId = n.id;
    setBounds(el, n.b, origin);
    if (n.asset) {
      el.src = assetPath(n.asset);
      el.alt = '';
      el.draggable = false;
      return el;
    }
    if (n.o !== undefined) el.style.opacity = n.o;
    if (n.image) {
      el.src = assetPath(n.image === '5196d95f0fe49a92d0bd4c2647dfe21443d04cf0' ? 'map.png' : 'avatar.png');
      el.alt = '';
      el.draggable = false;
    }
    if (n.t === 'ELLIPSE') el.style.borderRadius = '50%';
    else if (n.r) el.style.borderRadius = `${n.r}px`;
    if (n.clip) el.style.overflow = 'hidden';
    const backgrounds = (n.f || []).filter(p => p.type !== 'IMAGE').map(paint).filter(Boolean);
    if (backgrounds.length) el.style.backgroundImage = backgrounds.join(',');
    if (n.stroke?.length && n.sw) {
      const p = n.stroke[0];
      const color = p.type === 'SOLID' ? solid(p) : rgba(p.gradientStops[0].color);
      el.style.boxShadow = `inset 0 0 0 ${n.sw}px ${color}`;
    }
    const shadows = [];
    for (const e of n.fx || []) {
      if (e.type === 'DROP_SHADOW' || e.type === 'INNER_SHADOW') shadows.push(`${e.type === 'INNER_SHADOW' ? 'inset ' : ''}${e.offset.x}px ${e.offset.y}px ${e.radius}px ${e.spread || 0}px ${rgba(e.color)}`);
      if (e.type === 'LAYER_BLUR') el.style.filter = `blur(${e.radius / 2}px)`;
      if (e.type === 'GLASS' || e.type === 'BACKGROUND_BLUR') el.style.backdropFilter = `blur(${e.type === 'GLASS' ? 8 : e.radius / 2}px)`;
    }
    if (shadows.length) el.style.boxShadow = [el.style.boxShadow, ...shadows].filter(Boolean).join(',');
    if (n.text !== undefined) {
      const size = n.size || n.segments[0]?.z || 16;
      font(el, n.font || n.segments[0]?.f, size);
      const line = n.line?.unit === 'PIXELS' ? n.line.value : n.line?.unit === 'PERCENT' ? size * n.line.value / 100 : n.b[3];
      el.style.lineHeight = `${line}px`;
      el.style.textAlign = (n.align || 'LEFT').toLowerCase();
      for (const s of n.segments || [{ s: n.text }]) {
        const span = document.createElement('span');
        span.textContent = s.s;
        font(span, s.f, s.z);
        span.style.color = solid(s.p?.[0]);
        el.append(span);
      }
    }
    for (const c of n.c || []) el.append(render(c, n.b));
    return el;
  }

  function backdrop() {
    const el = document.createElement('div');
    el.className = 'voice-backdrop';
    // The original SVG geometry and filters are retained; only motion anchors are added.
    el.innerHTML = D.glowSvg;
    const svg = el.querySelector('svg');
    svg.querySelector('g[opacity="0.2"]').dataset.nodeId = '2387:6270';
    svg.querySelector('circle[fill="#FF753E"]').parentElement.dataset.nodeId = '2387:6273';
    svg.querySelector('circle[fill="#4E5AFF"]').parentElement.dataset.nodeId = '2387:6274';
    for (const [id, color] of [['2394:5819', 'orange'], ['2394:5820', 'blue']]) {
      const fog = document.createElement('div');
      fog.className = `volume-fog volume-fog--${color}`;
      fog.dataset.nodeId = id;
      el.append(fog);
    }
    return el;
  }

  function waveform() {
    const el = document.createElement('div');
    el.className = 'wave';
    el.dataset.nodeId = '2387:6275';
    el.setAttribute('aria-hidden', 'true');
    const bars = document.createElement('div');
    bars.className = 'wave-bars';
    D.bars.forEach((b, index) => {
      const bar = document.createElement('i');
      bar.className = 'wave-bar';
      bar.dataset.nodeId = b.id;
      Object.assign(bar.style, { left: `${index * 6}px`, top: `${b.y - 724}px`, height: `${b.h}px`, backgroundPosition: `${-index * 6}px center` });
      bars.append(bar);
    });
    el.append(bars);
    return el;
  }

  const first = render(D.first);
  const speaking = render(D.speaking);
  first.classList.add('scene');
  speaking.classList.add('scene');
  phone.append(first, speaking);

  const transcriptNodes = [];
  for (const soft of [true, false]) {
    const window = document.createElement('div');
    window.className = `transcript-window${soft ? ' transcript-window--soft' : ''}`;
    if (soft) window.dataset.nodeId = '2387:6330';
    const text = document.createElement('div');
    text.className = 'transcript';
    text.dataset.nodeId = soft ? '2387:6332' : '2387:6329';
    if (soft) window.setAttribute('aria-hidden', 'true');
    window.append(text);
    speaking.append(window);
    transcriptNodes.push(text);
  }

  for (const [id, className] of [['2387:6334', 'touch-ring'], ['2387:6333', 'touch-dot']]) {
    const el = document.createElement('div');
    el.className = className;
    el.dataset.nodeId = id;
    el.setAttribute('aria-hidden', 'true');
    phone.append(el);
  }

  const hold = document.createElement('button');
  hold.className = 'hold-target';
  hold.setAttribute('aria-label', '点击输入或按住说话');
  const reset = document.createElement('button');
  reset.className = 'reset-target';
  reset.setAttribute('aria-label', '重新播放');
  phone.append(hold, reset);

  let animations = [];
  let frame = 0;
  let time = 0;
  let running = !reduceMotion.matches;
  let mode = 'auto';
  let previous = 0;
  let count = -1;
  let pressedAt = null;
  let pointerStartY = 0;
  let cancelHold = false;
  let settleAt = 0;
  const chars = Array.from(D.transcript.text);

  function draw(ms) {
    time = Math.max(0, Math.min(duration, ms));
    phone.classList.toggle('is-overflow', time >= 9336);
    animations.forEach(a => { a.currentTime = time; });
    const next = time < D.timing.startMs ? 0 : Math.min(chars.length, 1 + Math.floor((time - D.timing.startMs) / D.timing.staggerStepMs));
    if (next !== count) {
      const value = chars.slice(0, next).join('');
      transcriptNodes.forEach(el => { el.textContent = value; });
      count = next;
    }
    if (reduceMotion.matches) {
      const active = time >= 1700;
      first.style.opacity = active ? 0 : 1;
      speaking.style.opacity = active ? 1 : 0;
      speaking.querySelector('[data-node-id="2387:6314"]').style.opacity = time >= 3000 ? 0 : 1;
    }
  }

  function tick(now) {
    const delta = previous ? Math.min(80, now - previous) : 0;
    previous = now;
    if (running && mode === 'auto') draw((time + delta) % duration);
    if (mode === 'hold' && pressedAt !== null) {
      const elapsed = now - pressedAt;
      const next = elapsed < 420 ? 700 + elapsed * .65 : 1700 + elapsed - 420;
      draw(Math.min(9600, next));
    }
    if (mode === 'settle') {
      const elapsed = now - settleAt;
      draw(Math.min(duration, 9800 + elapsed));
      if (elapsed >= 2200) { mode = 'idle'; draw(0); }
    }
    frame = requestAnimationFrame(tick);
  }

  function restart() {
    pressedAt = null;
    phone.classList.remove('is-holding');
    mode = 'auto';
    running = !reduceMotion.matches;
    previous = 0;
    draw(0);
  }

  function startHold(y, now = performance.now()) {
    mode = 'hold'; running = false; pressedAt = now; pointerStartY = y; cancelHold = false;
    phone.classList.add('is-holding');
    draw(700);
  }

  function endHold() {
    if (pressedAt === null) return;
    const elapsed = performance.now() - pressedAt;
    pressedAt = null;
    phone.classList.remove('is-holding');
    if (elapsed < 420 || cancelHold) { mode = 'idle'; draw(0); return; }
    // Keep the actually transcribed phrase on screen after release.
    const value = transcriptNodes[1].textContent;
    mode = 'settle'; settleAt = performance.now();
    draw(9800);
    transcriptNodes.forEach(el => { el.textContent = value; });
    count = chars.length;
  }

  hold.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); hold.setPointerCapture(e.pointerId); startHold(e.clientY); });
  hold.addEventListener('pointermove', e => { if (pressedAt !== null) cancelHold = pointerStartY - e.clientY > 64 * preview.clientWidth / 375; });
  hold.addEventListener('pointerup', endHold);
  hold.addEventListener('pointercancel', () => { cancelHold = true; endHold(); });
  hold.addEventListener('contextmenu', e => e.preventDefault());
  hold.addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); startHold(0); } });
  hold.addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); endHold(); } });
  reset.addEventListener('click', restart);
  document.addEventListener('keydown', e => { if (e.target === hold) return; if (e.code === 'KeyR') restart(); if (e.code === 'Space') { e.preventDefault(); running = !running; mode = 'auto'; } });
  const resize = () => phone.style.setProperty('--scale', preview.clientWidth / 375);
  new ResizeObserver(resize).observe(preview);
  resize();
  // Wait for the first style calculation before collecting the native CSS timelines.
  requestAnimationFrame(() => {
    animations = phone.getAnimations({ subtree: true });
    animations.forEach(a => a.pause());
    draw(0);
    frame = requestAnimationFrame(tick);
  });
  window.voiceDemo = Object.freeze({
    seek(seconds) { running = false; mode = 'idle'; draw(seconds * 1000); },
    play() { mode = 'auto'; running = true; },
    pause() { running = false; mode = 'idle'; },
    restart,
    get state() { return { time: time / 1000, mode, running, animatedTracks: animations.length, text: transcriptNodes[1].textContent }; }
  });
  window.addEventListener('pagehide', () => cancelAnimationFrame(frame));
})();
