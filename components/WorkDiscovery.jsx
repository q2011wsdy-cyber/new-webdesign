function WorkProjectCover({ work, theme }) {
  const covers = {
    '02': 'assets/works/preview-covers/pimax.png',
    '01': 'assets/works/preview-covers/huolala.png',
    'uvpinter': 'assets/works/preview-covers/atomform.png',
    'uv-print': 'assets/works/preview-covers/3d-print.png',
  };
  const backgrounds = { '02':'#66cd26', '01':'#fa4d00', 'uvpinter':'#06aeff', 'uv-print':'#07060c' };
  return <div className="work-tile" style={{position:'relative',overflow:'hidden',background:backgrounds[work.n] || '#181818'}}>
    <img className="work-upload-cover" src={covers[work.n] || work.cover?.src || work.img} alt={work.t} draggable={false}/>
    {work.n === '02' && <img className="work-upload-cover discovery-hover-cover" src="assets/works/pimax/home-preview-opening-animated.svg" alt="" aria-hidden="true" draggable={false}/>}
  </div>;
}

/** Horizontal project gallery for the homepage. */
function WorkDiscovery({ works, lang, theme, onOpen }) {
  const rail = React.useRef(null);
  const drag = React.useRef(null);
  const stopWheel = React.useRef(() => {});
  const suppressClick = React.useRef(false);
  const rememberedScroll = React.useRef(0);
  const layout = React.useRef({ width:0, gap:12, viewport:0, max:0 });
  const mode = 'rail';
  const [dragging, setDragging] = React.useState(false);
  const zh = lang === 'zh';
  const projects = works.map(work => ({...work, t:work.n === 'uvpinter' ? 'Atomform' : work.n === 'uv-print' ? (zh ? '3D 打印屏幕 UI 设计' : '3D Printer UI') : work.t, y:work.n === '02' ? '2024' : work.y || '2026'}));
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const update = React.useCallback(() => {
    const node = rail.current;
    if (!node || mode !== 'rail') return;
    // Ignore the browser's temporary clamping while a new viewport is measured.
    if (!layout.current.viewport || Math.abs(node.clientWidth - layout.current.viewport) < 1) rememberedScroll.current = node.scrollLeft;
  }, [mode]);
  React.useLayoutEffect(() => {
    const node = rail.current;
    const resize = () => {
      node.parentElement.style.setProperty('--discovery-viewport', `${document.documentElement.clientWidth}px`);
      const style = getComputedStyle(node);
      const inset = parseFloat(style.paddingLeft) || 0;
      const gap = parseFloat(style.columnGap) || 12;
      const chapter = node.closest('.preview-first-screen');
      const intro = chapter?.querySelector('.preview-intro');
      const px = value => parseFloat(value) || 0;
      const previous = layout.current, left = rememberedScroll.current;
      const atEnd = previous.max > 0 && left >= previous.max - 1;
      const naturalWidth = matchMedia('(max-width: 767px)').matches ? node.clientWidth * .86 : (node.clientWidth - inset - gap * 2) / 2.1;
      const fullWidth = Math.max(72, node.clientWidth - inset * 2);
      let width = Math.min(naturalWidth, fullWidth);
      if (chapter && intro) {
        const style = getComputedStyle(chapter);
        const captionHeight = Math.max(...[...node.querySelectorAll('.discovery-caption')].map(caption =>
          caption.getBoundingClientRect().height + px(getComputedStyle(caption).marginTop)));
        const reserved = px(style.paddingTop) + px(style.paddingBottom) + intro.getBoundingClientRect().height
          + px(getComputedStyle(intro).marginBottom) + captionHeight;
        const availableHeight = Math.max(72, chapter.clientHeight - reserved);
        // Use tall viewports for larger covers; visible card count follows the space.
        const coverHeight = Math.min(availableHeight, Math.max(naturalWidth / 1.6, availableHeight * .82));
        width = Math.min(fullWidth, coverHeight * 1.6);
      }
      node.style.setProperty('--discovery-card-width', `${width}px`);
      node.style.setProperty('--discovery-cover-height', `${width / 1.6}px`);
      const max = Math.max(0, node.scrollWidth - node.clientWidth);
      if (previous.width && (Math.abs(width - previous.width) > .5 || node.clientWidth !== previous.viewport)) {
        stopWheel.current();
        node.scrollLeft = atEnd ? max : Math.min(max, left / (previous.width + previous.gap) * (width + gap));
      }
      layout.current = { width, gap, max, viewport:node.clientWidth };
      update();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    const chapter = node.closest('.preview-first-screen');
    if (chapter) {
      observer.observe(chapter);
      const intro = chapter.querySelector('.preview-intro');
      if (intro) observer.observe(intro);
    }
    window.addEventListener('resize', resize);
    resize();
    node.scrollLeft = mode === 'rail' ? rememberedScroll.current : 0;
    update();
    return () => { observer.disconnect(); window.removeEventListener('resize', resize); };
  }, [mode, works.length, update]);
  React.useEffect(() => {
    const node = rail.current;
    let frame = 0, target = node.scrollLeft;
    const cancel = () => { cancelAnimationFrame(frame); frame = 0; target = node.scrollLeft; };
    stopWheel.current = cancel;
    const animate = () => {
      const distance = target - node.scrollLeft;
      if (Math.abs(distance) < .5) { node.scrollLeft = target; frame = 0; return; }
      const before = node.scrollLeft;
      node.scrollLeft += distance * .2;
      if (node.scrollLeft === before) { node.scrollLeft = target; frame = 0; return; }
      frame = requestAnimationFrame(animate);
    };
    const wheel = event => {
      if (event.ctrlKey || event.metaKey || drag.current || window.scrollY > 1) return;
      const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY)
        * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? node.clientWidth : 1);
      if (!delta) return;
      const next = Math.max(0, Math.min(node.scrollWidth - node.clientWidth, (frame ? target : node.scrollLeft) + delta));
      if (Math.abs(next - node.scrollLeft) < .5 && !frame) return;
      event.preventDefault();
      target = next;
      if (reduced()) { node.scrollLeft = target; return; }
      if (!frame) frame = requestAnimationFrame(animate);
    };
    // Include the fixed header so its wheel events follow the same case-first sequence.
    const chapter = node.closest('.home-discovery-page') || node.closest('.preview-stage') || node;
    chapter.addEventListener('wheel', wheel, {passive:false});
    return () => { cancel(); chapter.removeEventListener('wheel', wheel); stopWheel.current = () => {}; };
  }, []);
  const go = direction => {
    stopWheel.current();
    const node = rail.current;
    if (!node || mode !== 'rail') return;
    const step = node.children[0]?.getBoundingClientRect().width + (parseFloat(getComputedStyle(node).columnGap) || 12);
    node.scrollBy({ left: step * direction, behavior: reduced() ? 'instant' : 'smooth' });
  };
  React.useEffect(() => {
    if (reduced()) return;
    [...rail.current.children].forEach((card, index) => {
      card.animate([{ opacity: .4, transform: 'translateY(9px)' }, { opacity: 1, transform: 'translateY(0)' }], {
        duration: 330, delay: index * 25, easing: 'cubic-bezier(.2,.8,.2,1)',
      });
    });
  }, [mode]);
  const pointerDown = event => {
    suppressClick.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0 || mode !== 'rail') return;
    stopWheel.current();
    const node = rail.current;
    drag.current = { id: event.pointerId, x: event.clientX, left: node.scrollLeft, lastX: event.clientX, time: performance.now(), velocity: 0, moved: false };
  };
  const pointerMove = event => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    const node = rail.current, delta = event.clientX - state.x;
    if (!state.moved && Math.abs(delta) < 7) return;
    if (!state.moved) {
      state.moved = true;
      suppressClick.current = true;
      setDragging(true);
      node.classList.add('is-dragging');
      node.setPointerCapture(event.pointerId);
    }
    event.preventDefault();
    const now = performance.now(), dt = Math.max(1, now - state.time);
    state.velocity = state.velocity * .55 + ((state.lastX - event.clientX) / dt) * .45;
    state.lastX = event.clientX; state.time = now;
    node.scrollLeft = state.left - delta;
  };
  const finishDrag = event => {
    const state = drag.current;
    if (!state || state.id !== event.pointerId) return;
    drag.current = null;
    const node = rail.current;
    if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId);
    if (!state.moved) return;
    setDragging(false);
    node.classList.remove('is-dragging');
    const step = node.children[0].getBoundingClientRect().width + (parseFloat(getComputedStyle(node).columnGap) || 12);
    const velocity = performance.now() - state.time < 100 ? Math.max(-2.5, Math.min(2.5, state.velocity)) : 0;
    const target = event.type === 'pointercancel' ? node.scrollLeft : Math.round((node.scrollLeft + velocity * 110) / step) * step;
    node.scrollTo({ left: target, behavior: reduced() ? 'instant' : 'smooth' });
    window.setTimeout(() => { suppressClick.current = false; }, 0);
  };
  return <section id="case-gallery" className={`discovery-preview is-${mode}${dragging ? ' is-dragging' : ''}`} aria-label={zh ? '案例浏览' : 'Browse projects'}>

    <ul ref={rail} className="discovery-rail" data-native-scroll="true" aria-label={zh ? '案例封面' : 'Project covers'} tabIndex={mode === 'rail' ? 0 : -1}
      onScroll={update} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={finishDrag} onPointerCancel={finishDrag}
      onLostPointerCapture={() => { drag.current = null; setDragging(false); rail.current.classList.remove('is-dragging'); }}
      onDragStart={event => event.preventDefault()}
      onClickCapture={event => { if (suppressClick.current) { event.preventDefault(); event.stopPropagation(); } }}
      onKeyDown={event => {
        if (event.target !== event.currentTarget || mode !== 'rail') return;
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); go(event.key === 'ArrowRight' ? 1 : -1); }
        if (event.key === 'Home' || event.key === 'End') { stopWheel.current(); event.preventDefault(); rail.current.scrollTo({ left: event.key === 'Home' ? 0 : rail.current.scrollWidth, behavior: reduced() ? 'instant' : 'smooth' }); }
      }}>
      {projects.map(work => <li className="discovery-card" key={work.n}>
        <a className="work-card" href={work.href} aria-label={work.t} onClick={onOpen(work.href)}>
          <WorkProjectCover work={work} theme={theme}/>
          <div className="discovery-caption"><span>{work.t}</span><span>{work.y || (work.n === 'uvpinter' ? '2026' : '')}</span></div>
        </a>
      </li>)}
    </ul>

  </section>;
}
window.WorkDiscovery = WorkDiscovery;
