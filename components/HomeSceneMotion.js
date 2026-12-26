/** Work hands off to About on one axis; the remaining content scrolls in natural document flow. */
window.setupHomeSceneMotion = function setupHomeSceneMotion(root) {
  const track = root?.querySelector('.preview-scroll-track');
  const stage = root?.querySelector('.preview-stage');
  const first = root?.querySelector('.preview-first-screen');
  const panels = [...(root?.querySelectorAll('.preview-story-panel') || [])];
  const about = panels[0];
  const interests = about?.querySelector('.preview-interest-screen');
  const nav = root?.querySelector('.preview-section-nav');
  if (!track || !stage || !first || panels.length !== 1 || !nav) return;
  const spacer=document.createElement('div');
  spacer.setAttribute('aria-hidden','true');
  spacer.style.pointerEvents='none';
  track.appendChild(spacer);
  const links = [...nav.querySelectorAll('[data-preview-nav]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const body = document.body;
  const nativeScroll=matchMedia('(max-width:767px)').matches;
  const scrollHost=nativeScroll?window:track;
  let themeTint=document.querySelector('meta[name="theme-color"]');
  if(themeTint){themeTint.remove();themeTint=null;}

  const base = getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim() || '#ffffff';
  const probe = document.createElement('span'); probe.style.color = base; root.append(probe);
  const baseRGB = getComputedStyle(probe).color.match(/[\d.]+/g).slice(0, 3).map(Number);
  probe.style.color = 'var(--color-fg)';
  const ink = getComputedStyle(probe).color;
  probe.remove();
  const clamp = v => Math.max(0, Math.min(1, v));
  const ease = v => { const p = clamp(v); return p * p * (3 - 2 * p); };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  let frame = 0, initialFrame = 0, target = 0, current = 0;
  let viewport = Math.max(1, stage.clientHeight), aboutEnd = 2, maxProgress = 1;
  let interestTop = Infinity;

  // Hover artwork is decorative; the page keeps its selected theme.
  const luminance = (baseRGB[0] * .2126 + baseRGB[1] * .7152 + baseRGB[2] * .0722) / 255;
  const light = ease((luminance - .65) / .20);
  body.style.setProperty('--preview-scene-bg', `rgb(${baseRGB.map(Math.round).join(',')})`);
  body.style.setProperty('--preview-dots-opacity', '1');
  body.style.setProperty('--preview-dots-color', `rgba(${mix([255,255,255], [0,0,0], light).map(Math.round).join(',')},.25)`);
  root.style.setProperty('--scene-ink', ink);

  const paint = () => {
    const p = current;
    // Adjacent content shares exactly the same displacement. Neither surface fades out.
    first.style.transform = `translate3d(0,${(-Math.min(p, 1) * viewport).toFixed(2)}px,0)`;
    first.style.opacity = '1';
    first.style.visibility = p >= 1 ? 'hidden' : 'visible';
    first.style.pointerEvents = p >= 1 ? 'none' : 'auto';
    first.inert = p >= 1;
    first.setAttribute('aria-hidden', String(p >= 1));
    const aboutVisible = p > .001;
    about.style.transform = `translate3d(0,${((1 - p) * viewport).toFixed(2)}px,0)`;
    about.style.opacity = '1';
    about.style.visibility = aboutVisible ? 'visible' : 'hidden';
    about.style.pointerEvents = aboutVisible ? 'auto' : 'none';
    about.inert = !aboutVisible;
    about.setAttribute('aria-hidden', String(!aboutVisible));
    const view = p < .5 ? 'work' : 'about';
    if (nav.dataset.view !== view) {
      nav.dataset.view = view;
      links.forEach(link => link.dataset.previewNav === view ? link.setAttribute('aria-current', 'page') : link.removeAttribute('aria-current'));
      const hash = view === 'work' ? '#works' : '#about';
      if (location.hash !== hash) history.replaceState(history.state, '', hash);
      root.dispatchEvent(new CustomEvent('preview-view-change', { detail: view }));
    }
    root.dataset.sceneProgress = p.toFixed(4);
    root.dataset.aboutEnd = aboutEnd.toFixed(4);
    root.dataset.scene = p < .5 ? 'cases' : 'about';
    // Paint one continuous backdrop under both panels, in either scroll direction.
    const artwork = interests?.querySelector('.preview-interest-stage');
    const artworkTop = interestTop + (artwork?.offsetTop || 0);
    const entered = p - Math.max(1.02, artworkTop / viewport);
    const fade = ease(entered / .38);
    const darkInkNeeded = light && fade < .54;
    const sceneColor='rgb(' + baseRGB.map(c => Math.round(c * (1 - fade))).join(',') + ')';
    body.style.setProperty('--preview-scene-bg',sceneColor);

    body.style.setProperty('--preview-dots-opacity', String(1 - fade));
    root.style.setProperty('--scene-ink', darkInkNeeded || !fade ? ink : '#f5f5f5');
    root.style.setProperty('--art-opacity', String(light ? fade : 1));
    root.toggleAttribute('data-interest-screen', fade >= .54);
  };
  const tick = () => {
    frame = 0;
    current = reduce.matches ? target : current + (target - current) * .18;
    if (Math.abs(current - target) < .0005) current = target;
    paint();
    if (current !== target) frame = requestAnimationFrame(tick);
  };
  const update = () => {
    target = Math.max(0, Math.min(maxProgress, (nativeScroll?window.scrollY:track.scrollTop) / viewport));
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const measure = () => {
    viewport = Math.max(1, stage.clientHeight);
    const copy=about.querySelector('.preview-about-copy');
    const title=about.querySelector('.preview-about-header');
    const cover=first.querySelector('.work-tile');
    const last=about.querySelector('.preview-about-background li:last-child');
    const caption=interests?.querySelector('h3');
    if(copy && title && cover){
      const endOfCover=cover.getBoundingClientRect().bottom-first.getBoundingClientRect().top;
      const titleShift=parseFloat(getComputedStyle(title).top)||0;
      copy.style.paddingTop=Math.max(0,200-viewport+endOfCover-titleShift)+'px';
    }
    if(last && caption){
      const margin=parseFloat(getComputedStyle(interests).marginTop)||0;
      const gap=caption.getBoundingClientRect().top-last.getBoundingClientRect().bottom;
      if(Math.abs(gap-200)>.5) interests.style.marginTop=(margin+200-gap)+'px';
    }
    aboutEnd = 1 + Math.max(viewport, interests ? interests.offsetTop + interests.offsetHeight : about.scrollHeight) / viewport;
    interestTop = interests?.offsetTop ?? Infinity;
    // Once the sticky stage reaches the last readable portion of About, it
    // unpins and carries About into the footer without leftover card scenes.
    maxProgress = aboutEnd - 1;
    spacer.style.height=nativeScroll?'0px':`${(aboutEnd-1)*viewport}px`;
    track.style.setProperty('--home-track-height',`${aboutEnd*viewport}px`);
    update();
  };
  const navigate = (view, smooth = true) => {
    scrollHost.scrollTo({top:(view === 'about' ? viewport : 0), behavior:smooth && !reduce.matches ? 'smooth' : 'instant'});
  };
  const onNavClick = event => {
    const link = event.target.closest('[data-preview-nav]');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    navigate(link.dataset.previewNav);
  };
  const onHashChange = () => {
    if (location.hash === '#about' || location.hash === '#works') navigate(location.hash === '#about' ? 'about' : 'work');
  };
  measure();
  current = target; paint();
  if (location.hash === '#about' && (nativeScroll?window.scrollY:track.scrollTop) < viewport * .5) initialFrame = requestAnimationFrame(() => navigate('about', false));
  const observer = new ResizeObserver(measure);
  observer.observe(stage); observer.observe(about);
  const cover=first.querySelector('.work-tile');if(cover) observer.observe(cover);
  nav.addEventListener('click', onNavClick);
  window.addEventListener('hashchange', onHashChange);
  scrollHost.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', measure);
  reduce.addEventListener('change', update);
  return () => {
    cancelAnimationFrame(frame); cancelAnimationFrame(initialFrame); observer.disconnect(); spacer.remove();
    nav.removeEventListener('click', onNavClick);
    window.removeEventListener('hashchange', onHashChange);
    scrollHost.removeEventListener('scroll', update);
    window.removeEventListener('resize', measure);
    reduce.removeEventListener('change', update);
    body.style.removeProperty('--preview-scene-bg');
    body.style.removeProperty('--preview-dots-opacity');
    body.style.removeProperty('--preview-dots-color');
    root.removeAttribute('data-interest-screen');
  };
};
