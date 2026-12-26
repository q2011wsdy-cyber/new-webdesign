function bindGlassMotion(surface) {
  const target = surface.closest('.site-case-close,.hero-logo-link,.discovery-arrows button') || surface;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const listen = (el, type, fn) => el.addEventListener(type, fn, {signal: events.signal});
  let press, timer;
  const light = e => {
    if (target.matches(':disabled')) return;
    const r = target.getBoundingClientRect();
    const x = Math.max(-.5, Math.min(.5, (e.clientX-r.left)/r.width-.5));
    const y = Math.max(-.5, Math.min(.5, (e.clientY-r.top)/r.height-.5));
    if (Math.hypot(x,y) > .05) surface.style.setProperty('--glint', Math.atan2(x,-y)+'rad');
    surface.style.setProperty('--shine', (50+x*100)+'% '+(50+y*100)+'%');
  };
  listen(target,'pointerenter',e=>{
    if (target.matches(':disabled')) return;
    light(e);
    if (e.pointerType !== 'touch') surface.dataset.lit = '';
  });
  listen(target,'pointermove',light);
  listen(target,'pointerleave',()=>{
    delete surface.dataset.lit;
    if (!press) {
      surface.style.removeProperty('--glint');
      surface.style.removeProperty('--shine');
    }
  });
  function release(e) {
    if (!press || (e.pointerId != null && press.id !== e.pointerId)) return;
    press = null;
    window.removeEventListener('pointermove',pull);
    surface.style.removeProperty('transform');
    timer = setTimeout(()=>delete surface.dataset.pressed, 95);
  }
  function pull(e) {
    if (e.pointerId !== press.id || reduced.matches) return;
    light(e);
    const {rect:r,x,y} = press;
    const dx = e.clientX - (r.width <= 72 ? x : Math.max(r.left,Math.min(r.right,e.clientX)));
    const dy = e.clientY - (r.width <= 72 ? y : Math.max(r.top,Math.min(r.bottom,e.clientY)));
    const d = Math.hypot(dx,dy), k = d/(d+46), a = Math.atan2(dy,dx);
    surface.style.transform = 'translate('+10*k*Math.cos(a)+'px,'+10*k*Math.sin(a)+'px) rotate('+a+'rad) scale('+(1+.14*k)+','+(1-.08*k)+') rotate('+(-a)+'rad)';
  }
  listen(target,'dragstart',e=>e.preventDefault());
  listen(target,'pointerdown',e=>{
    if (!e.isPrimary || e.button || target.matches(':disabled')) return;
    clearTimeout(timer);
    light(e);
    press = {id:e.pointerId,rect:target.getBoundingClientRect(),x:e.clientX,y:e.clientY};
    surface.dataset.pressed = '';
    window.addEventListener('pointermove',pull);
  });
  for (const type of ['pointerup','pointercancel','blur']) listen(window,type,release);
  return ()=>{events.abort();window.removeEventListener('pointermove',pull);clearTimeout(timer)};
}

/** GlassSurface backdrop pipeline adapted from React Bits (DavidHDev/react-bits).
 * Keeps the existing global React/static-page setup and button semantics.
 */
function GlassSurface({ children, style, controlCount, className = '', borderRadius, distortionScale = -28, mapBlur = 3, smoothRefraction = true }) {
  const host = React.useRef(null);
  React.useEffect(() => bindGlassMotion(host.current), []);
  const mapRef = React.useRef(null);
  const id = `surface-${React.useId().replace(/:/g, '')}`;
  const [supported, setSupported] = React.useState(false);
  React.useEffect(() => {
    const ua = navigator.userAgent;
    setSupported(!(/Firefox/.test(ua) || (/Safari/.test(ua) && !/Chrome/.test(ua)))
      && CSS.supports('backdrop-filter', `url(#${id})`));
    const update = () => {
      const w = host.current.offsetWidth, h = host.current.offsetHeight;
      if (!w || !h) return;
      const edge = Math.min(w, h) * .035;
      const radius = borderRadius == null ? h / 2 : borderRadius;
      // Oversample only the lens map; geometry and displacement stay in CSS pixels.
      const resolution = smoothRefraction ? Math.max(6, window.devicePixelRatio || 1) : 1;
      const map = `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.ceil(w * resolution)}" height="${Math.ceil(h * resolution)}" viewBox="0 0 ${w} ${h}">
        <defs><linearGradient id="r" x1="100%" x2="0%"><stop stop-color="red" stop-opacity="0"/><stop offset="1" stop-color="red"/></linearGradient>
        <linearGradient id="b" x1="0%" y1="100%" x2="0%" y2="0%"><stop stop-color="blue" stop-opacity="0"/><stop offset="1" stop-color="blue"/></linearGradient></defs>
        <rect width="${w}" height="${h}" fill="black"/>
        <rect width="${w}" height="${h}" rx="${radius}" fill="url(#r)"/>
        <rect width="${w}" height="${h}" rx="${radius}" fill="url(#b)" style="mix-blend-mode:difference"/>
        <rect x="${edge}" y="${edge}" width="${w-edge*2}" height="${h-edge*2}" rx="${radius}" fill="hsl(0 0% 50% / .93)" style="filter:blur(${mapBlur}px)"/></svg>`;
      mapRef.current.setAttribute('href', `data:image/svg+xml,${encodeURIComponent(map)}`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(host.current);
    return () => observer.disconnect();
  }, [id, borderRadius, mapBlur, smoothRefraction]);
  return <div ref={host} className={`site-liquid-controls ${className}`} data-control-count={controlCount}
    data-svg-glass={supported} style={{...style, '--surface-filter': `url(#${id})`}}>
    <svg className="site-glass-filter" aria-hidden="true" focusable="false">
      <defs><filter id={id} x={smoothRefraction ? "-50%" : "0%"} y={smoothRefraction ? "-50%" : "0%"} width={smoothRefraction ? "200%" : "100%"} height={smoothRefraction ? "200%" : "100%"} colorInterpolationFilters="sRGB">
        <feImage ref={mapRef} x="0%" y="0%" width="100%" height="100%" preserveAspectRatio="none" result="rawMap"/>
        <feGaussianBlur in="rawMap" stdDeviation={smoothRefraction ? .45 : 0} edgeMode="duplicate" result="map"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale={distortionScale} xChannelSelector="R" yChannelSelector="B" result="redShift"/>
        <feColorMatrix in="redShift" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale={distortionScale + 5} xChannelSelector="R" yChannelSelector="B" result="greenShift"/>
        <feColorMatrix in="greenShift" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green"/>
        <feDisplacementMap in="SourceGraphic" in2="map" scale={distortionScale + 10} xChannelSelector="R" yChannelSelector="B" result="blueShift"/>
        <feColorMatrix in="blueShift" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue"/>
        <feBlend in="red" in2="green" mode="screen" result="rg"/>
        <feBlend in="rg" in2="blue" mode="screen" result="combined"/>
        <feGaussianBlur in="combined" stdDeviation={smoothRefraction ? .75 : .35} edgeMode="duplicate" result="antialiased"/>
        {smoothRefraction && <feComposite in="antialiased" in2="SourceGraphic" operator="over"/>}
      </filter></defs>
    </svg>
    {children}
  </div>;
}

/**
 * 全站共用顶栏：品牌文案、导航、主题切换、吸附与实底背景。
 * 修改此处即可同步首页与各作品详情页。
 */

function changeSiteTheme(nextTheme, setTheme) {
  const root = document.documentElement;
  if (root.hasAttribute('data-theme-transition')) return;
  const applyTheme = () => {
    window.markAsciiThemeManual?.();
    root.dataset.theme = nextTheme;
    setTheme(nextTheme);
  };
  if (!document.startViewTransition || !window.ReactDOM?.flushSync ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) {
    applyTheme();
    return;
  }
  root.setAttribute('data-theme-transition', '');
  const cleanup = () => root.removeAttribute('data-theme-transition');
  try {
    const transition = document.startViewTransition(() => window.ReactDOM.flushSync(applyTheme));
    transition.finished.then(cleanup, cleanup);
  } catch {
    cleanup();
    applyTheme();
  }
}

function getAsciiThemePalette(dark) {
  return {
    bg: 'var(--color-bg)', fg: 'var(--color-fg)', dim: 'var(--color-dim)',
    faint: 'var(--color-faint)', mute: 'var(--color-muted)', bigFg: 'var(--color-display)',
    heading: 'var(--color-heading)', line: 'var(--color-line)', dot: 'var(--color-dot)',
    green: 'var(--color-success)', accent: 'var(--color-accent)', chatBg: 'var(--color-chat-bg)',
    linkBorder: 'var(--color-link-border)', chip: 'var(--color-chip)', chipText: 'var(--color-chip-text)',
    curText: 'var(--color-cursor-text)', curDefault: 'var(--color-cursor-default)',
  };
}

/** 导航顺序与锚点 id（与首页 section id 一致） */
const SITE_NAV_ROUTES = [
  { label: 'work', hash: 'works' },
  { label: 'writing', hash: 'writing' },
  { label: 'lab', hash: 'lab' },
  { label: 'about', hash: 'about' },
];

function ScrambledBrand({ text, linkProbe = {} }) {
  const [displayText, setDisplayText] = React.useState(text);
  const [isScrambling, setIsScrambling] = React.useState(false);
  const timerRef = React.useRef(0);
  const runIdRef = React.useRef(0);

  React.useEffect(() => {
    setDisplayText(text);
    return () => window.clearInterval(timerRef.current);
  }, [text]);

  const scramble = (event) => {
    if (linkProbe.onMouseEnter) linkProbe.onMouseEnter(event);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    window.clearInterval(timerRef.current);
    const runId = ++runIdRef.current;
    const chars = 'x.x';
    const revealFrames = text.split('').map((character) => character === ' ' ? 0 : 4 + Math.floor(Math.random() * 11));
    let frame = 0;
    setIsScrambling(true);
    timerRef.current = window.setInterval(() => {
      if (runId !== runIdRef.current) return;
      setDisplayText(text.split('').map((character, index) => {
        if (character === ' ' || frame >= revealFrames[index]) return character;
        return chars[(index * 7 + frame * 3) % chars.length];
      }).join(''));
      frame += 1;
      if (frame >= 15) {
        window.clearInterval(timerRef.current);
        setDisplayText(text);
        setIsScrambling(false);
      }
    }, 30);
  };

  return (
    <span
      className={`site-scrambled-brand${isScrambling ? ' is-scrambling' : ''}`}
      onMouseEnter={scramble}
      onMouseLeave={linkProbe.onMouseLeave}
      onMouseMove={linkProbe.onMouseMove}
      style={{ display: 'inline-block', minWidth: `${text.length}ch`, whiteSpace: 'pre' }}
      aria-hidden="true">
      {displayText}
    </span>
  );
}

function ViewportEdgeBlur() {
  const layers = ['top', 'bottom'].map(edge => (
    <div key={edge} className={'case-scroll-diffusion case-scroll-diffusion--' + edge} aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => {
        const progress = (index + 1) / 6;
        return <span key={index} style={{
          '--diffusion-radius': `${7 * (2 ** (4 * progress) - 1) / 15}px`,
          '--diffusion-start': index / 6,
          '--diffusion-end': progress,
        }} />;
      })}
    </div>
  ));
  return ReactDOM.createPortal(layers, document.body);
}

/**
 * @param {object} props
 * @param {string} [props.brand] 左侧品牌文案，默认 Super lee
 * @param {object} props.linkProbe 光标 hover
 * @param {boolean} props.dark
 * @param {string} props.theme
 * @param {function} props.setTheme
 * @param {string} [props.closeHref] 详情页关闭入口；传入后替代左侧品牌入口
 * @param {string} [props.homeHrefPrefix] 详情页填 '/'，首页留空
 * @param {string} [props.brandHref] 点击品牌回首页，默认 /
 * @param {function} [props.anchorClickFactory] 首页：(href) => (e) => void；详情页不传
 * @param {function} [props.closeOnClick] 详情页关闭动画完成后跳转；不传时保持普通链接
 */
function SiteTopbar({
  compactHero = false,
  logo,
  brand = 'Super lee',
  brandHref = '/',
  linkProbe,
  dark,
  theme,
  setTheme,
  lang = 'en',
  setLang,
  homeHrefPrefix = '',
  anchorClickFactory,
  closeHref,
  closeOnClick,
}) {
  const C = getAsciiThemePalette(dark);
  const topbarStyle = {
    display: 'flex',
    justifyContent: compactHero && !logo ? 'flex-end' : 'space-between',
    alignItems: 'center',
    paddingTop: 'max(20px, env(safe-area-inset-top, 0px))',
    paddingLeft: 'max(var(--page-gutter), env(safe-area-inset-left, 0px))',
    paddingRight: 'max(var(--page-gutter), env(safe-area-inset-right, 0px))',
    paddingBottom: 10,
    color: C.faint,
    fontSize: 11,
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    background: 'transparent',
    pointerEvents: 'none',
  };
  const topbarSpacerStyle = {
    height: 'calc(52px + max(20px, env(safe-area-inset-top, 0px)))',
    marginTop: -20,
    marginBottom: 24,
    pointerEvents: 'none',
  };
  const navLinks = {
    display: 'flex',
    gap: 0,
    alignItems: 'center',
    pointerEvents: 'auto',
    width: 'fit-content',
    height: 'var(--control-height)',
    '--liquid-scroll-shift': '0px',
  };
  return (
    <>
      <ViewportEdgeBlur />
      {!compactHero && <div aria-hidden="true" style={topbarSpacerStyle} />}
      <div className={compactHero ? 'hero-topbar' : undefined} style={topbarStyle}>
      <style>{`
        .site-scrambled-brand.is-scrambling {
          animation: site-brand-flicker 150ms steps(2, end) 3;
        }
        @keyframes site-brand-flicker {
          0%, 100% { opacity: 1; }
          50% { opacity: .68; }
        }
        .site-liquid-controls {
          position:relative; box-sizing:border-box; padding:4px;
          border:0; border-radius:var(--radius-pill);
          --tint:rgba(255,255,255,.43);
          --shade:rgba(33,40,56,.18);
          --reflection:rgba(255,255,255,.98);
          background:radial-gradient(ellipse at var(--shine,28% 0%),rgba(255,255,255,.16),transparent 74%),var(--tint);
          -webkit-backdrop-filter: blur(5px) saturate(1.35);
          backdrop-filter: blur(5px) saturate(1.35);
          box-shadow:0 3px 9px -3px var(--shade),0 1px 3px -1px var(--shade),
            inset 0 -2px 4px -2px var(--shade),inset 0 2px 3px -1px var(--reflection);
          transition:scale 580ms cubic-bezier(.2,1.48,.32,1),transform 620ms cubic-bezier(.18,1.55,.32,1),box-shadow 320ms;
        }
        :root[data-theme="dark"] .site-liquid-controls,
        #root [data-interest-screen] .site-liquid-controls {
          --tint:rgba(32,33,37,.52); --shade:rgba(0,0,0,.45); --reflection:rgba(255,255,255,.42);
        }
        .site-liquid-controls[data-svg-glass="true"] {
          backdrop-filter:var(--surface-filter) saturate(1.3);
        }
        .site-liquid-controls::after,.site-liquid-controls::before {
          content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;
        }
        .site-liquid-controls::after {
          padding:1px;
          background:conic-gradient(from var(--glint,-38deg),white,transparent 16%,var(--shade) 29%,var(--reflection) 49%,transparent 65%,var(--shade) 78%,white);
          -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);
          mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);
          -webkit-mask-composite:xor;mask-composite:exclude;
        }
        .site-liquid-controls::before {
          background:radial-gradient(ellipse at var(--shine,50% 20%),white,rgba(255,255,255,.22) 76%);
          opacity:0; transition:opacity 360ms;
        }
        .site-liquid-controls[data-lit] {scale:1.055;box-shadow:0 6px 16px -4px var(--shade),inset 0 -2px 5px -2px var(--shade),inset 0 2px 4px -1px var(--reflection)}
        .site-liquid-controls[data-lit]::before {opacity:.16}
        .site-liquid-controls[data-pressed] {scale:1.09;transition:scale 180ms ease-out}
        .site-liquid-controls[data-pressed]::before,.site-case-close[data-close-flash] .site-liquid-controls::before {opacity:.62;transition:opacity 65ms}
        #root .site-liquid-controls .preview-nav-indicator {border:0;box-shadow:0 1px 5px var(--shade),inset 0 1px 1px var(--reflection)}
        #root .discovery-arrows button {position:relative;border:0;background:transparent}
        .discovery-arrows .site-liquid-controls {display:grid;place-items:center;width:100%;height:100%;pointer-events:none}
        .discovery-arrows svg:not(.site-glass-filter) {position:relative}
        .site-glass-filter { position: absolute; width: 100%; height: 100%; inset: 0; opacity: 0; pointer-events: none; z-index: -1; }
        .site-liquid-button {
          position: relative;
          z-index: 1;
          flex: 1 1 0;
          height: var(--control-inner-height);
          min-width: 0;
          border: 0;
          border-radius: var(--radius-pill);
          background: transparent;
          box-shadow: none;
          transition:
            transform var(--duration-normal) var(--ease-out),
            color var(--duration-normal) var(--ease-out),
            background var(--duration-normal) var(--ease-out);
        }
        .site-liquid-controls[data-control-count="2"] {flex-shrink:0;min-width:calc(var(--control-inner-height) * 2 + 8px)}
        .site-liquid-controls[data-control-count="2"] .site-liquid-button {
          flex: 0 0 auto;
          min-width:var(--control-inner-height);
          white-space:nowrap;
        }
        /* Keep the link stationary so the moving glass cannot retrigger hover. */
        .site-case-close {
          pointer-events: auto;
          width: var(--control-height);
          height: var(--control-height);
          border-radius: var(--radius-pill);
          text-decoration: none;
          font-size: 20px;
          line-height: 1;
        }
        .site-case-close .site-liquid-controls {
          display: flex;
          height: 100%;
          pointer-events: none;
        }
        .site-case-close .site-liquid-button {display:grid;place-items:center}
        .site-liquid-button:hover {color:var(--color-fg)!important}
        @media (prefers-reduced-motion: reduce) {
          .site-liquid-controls {scale:1!important}
          .site-scrambled-brand { animation: none !important; }
          .site-case-close .site-liquid-controls,
          .site-case-close .site-liquid-controls::before,
          .site-liquid-controls[data-lit], .site-liquid-controls[data-pressed], .site-liquid-controls,
          .site-liquid-button { transition: none; }
        }
      `}</style>
      {compactHero && logo && <a className="hero-logo-link" href={brandHref} aria-label="Super Lee — 回到首页" {...linkProbe}>{logo}</a>}
      {!compactHero && !closeHref && <a
        href={brandHref}
        style={{
          color: C.faint,
          textDecoration: 'none',
          fontSize: 'var(--font-size-brand)',
          lineHeight: 1,
          pointerEvents: 'auto',
        }}
        aria-label="回到首页">
        <ScrambledBrand text={brand} linkProbe={linkProbe} />
      </a>}
      {closeHref && (
        <a className="site-case-close" href={closeHref} {...linkProbe}
          onClick={event => {
            if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
              const button = event.currentTarget;
              button.setAttribute('data-close-flash', '');
              window.setTimeout(() => button.removeAttribute('data-close-flash'), 500);
            }
            closeOnClick?.(event);
          }}
          aria-label={lang === 'zh' ? '关闭案例详情，回到作品列表' : 'Close project and return to work'}
          style={{ color: C.mute }}>
          <GlassSurface controlCount={1} distortionScale={-22} mapBlur={3} smoothRefraction>
            <span className="site-liquid-button" aria-hidden="true">×</span>
          </GlassSurface>
        </a>
      )}
      <GlassSurface controlCount={2} style={navLinks}>
        <button
          className="site-liquid-button"
          {...linkProbe}
          type="button"
          onClick={() => setLang && setLang(lang === 'en' ? 'zh' : 'en')}
          style={{
            color: C.mute,
            padding: '0 9px',
            cursor: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 1,
          }}
          aria-label={lang === 'en' ? '切换为中文' : 'Switch to English'}>
          {lang === 'en' ? '中' : 'EN'}
        </button>
        <button
          className="site-liquid-button"
          {...linkProbe}
          type="button"
          onClick={() => changeSiteTheme(dark ? 'light' : 'dark', setTheme)}
          style={{
            color: C.mute,
            padding: '0 9px',
            cursor: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            lineHeight: 0,
          }}
          aria-label={dark ? '切换为浅色' : '切换为深色'}>
          {compactHero ? <img src="assets/home/hero-carousel/moon.svg" alt="" /> : dark ? (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
      </GlassSurface>
      </div>
    </>
  );
}

window.getAsciiThemePalette = getAsciiThemePalette;
window.SITE_NAV_ROUTES = SITE_NAV_ROUTES;
window.SiteTopbar = SiteTopbar;

window.GlassSurface = GlassSurface;

window.SiteCopyright = function SiteCopyright({ className, style }) {
  return <footer className={className} style={{ ...style, textAlign: 'center', justifyContent: 'center' }}>@ 2026 · super lee</footer>;
};
