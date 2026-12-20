/** Work hands off to About on one axis; the remaining content scrolls in natural document flow. */
window.setupHomeSceneMotion = function setupHomeSceneMotion(root) {
  const track = root?.querySelector('.preview-scroll-track');
  const stage = root?.querySelector('.preview-stage');
  const first = root?.querySelector('.preview-first-screen');
  const panels = [...(root?.querySelectorAll('.preview-story-panel') || [])];
  const about = panels[0];
  const nav = root?.querySelector('.preview-section-nav');
  if (!track || !stage || !first || panels.length !== 1 || !nav) return;
  const links = [...nav.querySelectorAll('[data-preview-nav]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const body = document.body;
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
  };
  const tick = () => {
    frame = 0;
    current = reduce.matches ? target : current + (target - current) * .18;
    if (Math.abs(current - target) < .0005) current = target;
    paint();
    if (current !== target) frame = requestAnimationFrame(tick);
  };
  const update = () => {
    const top = track.getBoundingClientRect().top + scrollY;
    target = Math.max(0, Math.min(maxProgress, (scrollY - top) / viewport));
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const measure = () => {
    viewport = Math.max(1, stage.clientHeight);
    aboutEnd = 1 + Math.max(viewport, about.scrollHeight) / viewport;
    // Once the sticky stage reaches the last readable portion of About, it
    // unpins and carries About into the footer without leftover card scenes.
    maxProgress = aboutEnd - 1;
    track.style.height = `${aboutEnd * viewport}px`;
    update();
  };
  const navigate = (view, smooth = true) => {
    const top = track.getBoundingClientRect().top + scrollY;
    window.scrollTo({top:top + (view === 'about' ? viewport : 0), behavior:smooth && !reduce.matches ? 'smooth' : 'instant'});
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
  if (location.hash === '#about') initialFrame = requestAnimationFrame(() => navigate('about', false));
  const observer = new ResizeObserver(measure);
  observer.observe(stage); observer.observe(about);
  nav.addEventListener('click', onNavClick);
  window.addEventListener('hashchange', onHashChange);
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', measure);
  reduce.addEventListener('change', update);
  return () => {
    cancelAnimationFrame(frame); cancelAnimationFrame(initialFrame); observer.disconnect();
    nav.removeEventListener('click', onNavClick);
    window.removeEventListener('hashchange', onHashChange);
    window.removeEventListener('scroll', update);
    window.removeEventListener('resize', measure);
    reduce.removeEventListener('change', update);
    body.style.removeProperty('--preview-scene-bg');
    body.style.removeProperty('--preview-dots-opacity');
    body.style.removeProperty('--preview-dots-color');
  };
};
