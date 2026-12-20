// Homepage: horizontal work discovery, About and ASCII interests.

if (typeof window.getSiteCursorStyle !== 'function') {
  window.getSiteCursorStyle = function getSiteCursorStyleFallback(cur, C) {
    return {
      position: 'fixed', pointerEvents: 'none', zIndex: 200, left: cur.x, top: cur.y,
      transform: 'translate(-50%,-50%)', opacity: cur.visible ? 1 : 0,
      width: 10, height: 10, borderRadius: '50%', background: (C && C.curDefault) || '#6fb36f',
    };
  };
}

// Low-fi ASCII-ish placeholder "images" — each work gets a unique pattern
const PATTERNS = [
  { bg: '#1a1410', fg: '#d97757', glyph: '▞▚' },
  { bg: '#10181a', fg: '#6fb3a8', glyph: '◢◣' },
  { bg: '#181018', fg: '#b87fd9', glyph: '░▒▓' },
  { bg: '#1a1a10', fg: '#d4c06f', glyph: '╱╲' },
  { bg: '#101a14', fg: '#6fd48e', glyph: '●○' },
  { bg: '#1a1010', fg: '#d96f6f', glyph: '▼▲' },
];

const SELECTED_WORKS_DOTS = [
  [2.08,50.08], [34.08,50.08], [58.049,50.08], [66.049,50.08], [74.049,50.08], [98.018,50.08], [130.018,50.08], [145.986,50.08], [177.986,50.08], [2.08,42.08], [10.08,42.08],
  [26.08,42.08], [34.08,42.08], [50.049,42.08], [82.049,42.08], [98.018,42.08], [122.018,42.08], [145.986,42.08], [169.986,42.08], [2.08,34.08], [18.08,34.08], [34.08,34.08],
  [50.049,34.08], [82.049,34.08], [98.018,34.08], [114.018,34.08], [145.986,34.08], [161.986,34.08], [2.08,26.08], [18.08,26.08], [34.08,26.08], [50.049,26.08], [82.049,26.08],
  [98.018,26.08], [106.018,26.08], [114.018,26.08], [122.018,26.08], [145.986,26.08], [153.986,26.08], [2.08,18.08], [34.08,18.08], [50.049,18.08], [82.049,18.08], [98.018,18.08],
  [130.018,18.08], [145.986,18.08], [161.986,18.08], [2.08,10.08], [34.08,10.08], [50.049,10.08], [82.049,10.08], [98.018,10.08], [130.018,10.08], [145.986,10.08], [169.986,10.08],
  [2.08,2.08], [34.08,2.08], [58.049,2.08], [66.049,2.08], [74.049,2.08], [98.018,2.08], [106.018,2.08], [114.018,2.08], [122.018,2.08], [145.986,2.08], [177.986,2.08],
];

const PREVIEW_WORK_HISTORY = [
  { company: 'Atomform', roleZh: '资深产品设计师', roleEn: 'Senior Product Designer', dates: '2026.06-2026.09' },
  { company: 'Huolala', roleZh: '资深产品设计师', roleEn: 'Senior Product Designer', dates: '2021.09-2026.06' },
  { company: 'OPPO', roleZh: 'UI 设计师', roleEn: 'UI Designer', dates: '2019.03-2021.09' },
  { company: 'Meitu', roleZh: '视觉设计师', roleEn: 'Visual Designer', dates: '2017.11-2017.01' },
];

const HERO_SLIDES = [
  { id: 'eye', en: 'Curiosity broadens my horizons', zh: '好奇心拓宽了我的视野', alt: 'ASCII eye' },
  { id: 'coffee', en: 'No ideas? Coffee, then pretend to think.', zh: '没灵感？喝杯咖啡，再假装思考。', alt: 'ASCII coffee cup' },
  { id: 'cat', en: 'Cats taught empathy.', zh: '猫教会了我共情。', alt: 'ASCII cat' },
];

// Fit silhouettes into one optical frame while preserving character proportions.
const HERO_ART_LAYOUT = Object.fromEntries(Object.entries(window.HERO_ASCII_ART).map(([id, text]) => {
  const rows = text.split('\n');
  const points = rows.flatMap((row, y) => Array.from(row).flatMap((glyph, x) => glyph === ' ' ? [] : [{x, y}]));
  const minX = Math.min(...points.map(p => p.x)), maxX = Math.max(...points.map(p => p.x));
  const minY = Math.min(...points.map(p => p.y)), maxY = Math.max(...points.map(p => p.y));
  const width = maxX - minX + 1, height = maxY - minY + 1;
  const scale = Math.min(64 / width, 27 / height);
  const w = Math.round(width * scale), h = Math.round(height * scale);
  const left = Math.floor((90 - w) / 2), top = Math.floor((27 - h) / 2);
  const grid = Array.from({length: 35}, () => Array(90).fill(' '));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    grid[top + y][left + x] = rows[minY + Math.min(height - 1, Math.floor(y / scale))][minX + Math.min(width - 1, Math.floor(x / scale))] || ' ';
  }
  return [id, {art: grid.map(row => row.join('')).join('\n'), bottom: top + h}];
}));

// Stable per-cell variation keeps motion independent of React renders and slide changes.
const HeroAsciiArt = React.memo(function HeroAsciiArt({ id, label, art }) {
  const characters = React.useMemo(() => {
    const ramp = '.super*%&#';
    return Array.from(art || window.HERO_ASCII_ART[id]).map((glyph, index) => {
      if (glyph === ' ' || glyph === '\n') return glyph;
      const random = seed => {
        const value = Math.sin((index + 1) * 127.1 + seed * 311.7) * 43758.5453;
        return value - Math.floor(value);
      };
      const density = Math.max(0, ramp.indexOf(glyph)) / (ramp.length - 1);
      return <span key={index} className="hero-ascii-cell" style={{
        '--drift-duration': `${3 + random(1) * 5}s`,
        '--drift-delay': `${-random(2) * 8}s`,
        '--flicker-duration': `${1.8 + random(3) * 4.6}s`,
        '--flicker-delay': `${-random(4) * 7}s`,
        '--drift-x': `${(random(5) - .5) * .46}em`,
        '--drift-y': `${(random(6) - .5) * .5}em`,
        '--shade-low': .14 + density * .2,
        '--shade-mid': .38 + density * .4,
        '--shade-high': .68 + density * .32,
      }}>{glyph}</span>;
    });
  }, [id, art]);
  return <pre className="hero-ascii-text" role="img" aria-label={label}>{characters}</pre>;
});

// One shared character field moves between silhouettes instead of cross-fading images.
function HeroMorphArt({ id, label, reduced }) {
  const [art, setArt] = React.useState(HERO_ART_LAYOUT[id].art);
  const current = React.useRef(art);
  React.useEffect(() => {
    const target = HERO_ART_LAYOUT[id].art;
    if (reduced || current.current === target) {
      current.current = target;
      setArt(target);
      return;
    }
    const points = text => text.split('\n').flatMap((row, y) =>
      Array.from(row).flatMap((glyph, x) => glyph === ' ' ? [] : [{x, y, glyph}])
    );
    const from = points(current.current), to = points(target);
    const count = Math.max(from.length, to.length);
    const glyphs = 'super.#%*&';
    let frame, start;
    const tick = now => {
      if (start === undefined) start = now;
      const progress = Math.min(1, (now - start) / 250);
      if (progress === 1) {
        current.current = target;
        setArt(target);
        return;
      }
      // Update on each animation frame so the 250ms eased morph stays fluid.
      {
        const grid = Array.from({length: 35}, () => Array(90).fill(' '));
        const ease = progress * progress * (3 - 2 * progress);
        const spread = Math.sin(Math.PI * progress);
        for (let i = 0; i < count; i++) {
          const a = from[Math.floor(i * from.length / count)];
          const b = to[Math.floor(i * to.length / count)];
          const phase = i * 2.39996;
          const x = Math.round(a.x + (b.x - a.x) * ease + Math.sin(phase + progress * 4) * spread * 5);
          const y = Math.round(a.y + (b.y - a.y) * ease + Math.cos(phase + progress * 3) * spread * 2.5);
          if (x >= 0 && x < 90 && y >= 0 && y < 35) {
            grid[y][x] = progress < .18 ? a.glyph : progress > .82 ? b.glyph : glyphs[(i + Math.floor(progress * 12)) % glyphs.length];
          }
        }
        const next = grid.map(row => row.join('')).join('\n');
        current.current = next;
        setArt(next);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [id, reduced]);
  return <div className="hero-art hero-morph-art"><HeroAsciiArt id={id} label={label} art={art} /></div>;
}

function HeroMorphCaption({ text, reduced }) {
  const [display, setDisplay] = React.useState(text);
  const current = React.useRef(text);
  React.useEffect(() => {
    const before = current.current;
    if (reduced || before === text) {
      current.current = text;
      setDisplay(text);
      return;
    }
    const glyphs = 'super.#%*&';
    let frame, start;
    const tick = now => {
      if (start === undefined) start = now;
      const progress = Math.min(1, (now - start) / 250);
      const eased = progress * progress * (3 - 2 * progress);
      const length = Math.round(before.length + (text.length - before.length) * eased);
      const next = progress === 1 ? text : Array.from({length}, (_, index) => {
        const threshold = ((index * 17 + 7) % 31) / 31;
        if (eased > .25 + threshold * .7) return text[index] || '';
        if (eased < threshold * .2) return before[index] || '';
        return text[index] === ' ' ? ' ' : glyphs[(index + Math.floor(eased * 16)) % glyphs.length];
      }).join('');
      current.current = next;
      setDisplay(next);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, reduced]);
  return <p className="hero-morph-caption" aria-label={text}><span aria-hidden="true">{display}</span></p>;
}

// Original pixel portrait: side-swept hair, round glasses and a collared shirt.
const HERO_PORTRAIT_PIXELS = [
  '      #####      ',
  '    ########     ',
  '   ###    ###    ',
  '   ##      ##    ',
  '   #        #    ',
  '  ## ### ### #   ',
  '  #  # # # # #   ',
  '  #  ### ### #   ',
  '   #    #   #    ',
  '   #        #    ',
  '    #  ### #     ',
  '     #    #      ',
  '     ##  ##      ',
  '   ## #  # ##    ',
  '  #   ####   #   ',
  ' #    #  #    #  ',
  ' #    #  #    #  ',
];
function HeroPortraitBadge() {
  const Surface = window.GlassSurface;
  const rows = [
    '      #####      ',
    '    #########    ',
    '   ###########   ',
    '   ###########   ',
    '  #####  ######  ',
    '  ###      ####  ',
    '  ##         ##  ',
    '  #           #  ',
    '  #           #  ',
    '  #           #  ',
    '  #           #  ',
    '   #         #   ',
    '   #         #   ',
    '    ##     ##    ',
    '      #####      ',
    '      #   #      ',
    '    ###   ###    ',
    '  ##   ###   ##  ',
    ' ##           ## ',
  ];
  return <Surface className="hero-portrait-badge">
    <svg className="hero-portrait-icon" width="38" height="38" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      {rows.flatMap((row,y)=>Array.from(row).flatMap((cell,x)=>{
        if(cell!=='#') return [];
        const noise = Math.sin(x*127.1+y*311.7)*43758.5453;
        const grain = noise-Math.floor(noise);
        return <circle key={`${x}-${y}`} cx={5.6+x*1.8+(grain-.5)*.28} cy={3.8+y*1.8+Math.sin(x*3+y*7)*.12} r={.59+grain*.2} fill="currentColor" opacity={.72+grain*.28}/>;
      }))}
    </svg>
  </Surface>;
}

function AsciiHeroSection({ children }) {
  return <section id="about" className="preview-intro"><div className="preview-intro-copy">{children}</div></section>;
}

function HeroDecodeText({ text, className, delay = 0, duration = 760 }) {
  const [rendered, setRendered] = React.useState(text);

  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRendered(text);
      return undefined;
    }
    const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/\\[]{}*+~';
    const characters = Array.from(text);
    const codeTailLength = Math.max(4, Math.round(characters.length * .22));
    let frame = 0;
    let start = 0;
    let lastPaint = -Infinity;

    const tick = (now) => {
      if (!start) start = now;
      const elapsed = now - start;
      const visibleProgress = Math.max(0, Math.min(1, (elapsed - delay) / duration));
      if (elapsed - lastPaint >= 42 || visibleProgress === 1) {
        // Resolve the actual copy while the line is still heavily blurred, so the
        // final sharp frame never exposes a single scrambled glyph or tail.
        const resolveLine = elapsed - delay >= duration * .42 || visibleProgress === 1;
        const tailProgress = Math.max(0, Math.min(1, (elapsed - delay - duration * .04) / (duration * .34)));
        const visibleTailLength = Math.ceil(codeTailLength * (1 - tailProgress));
        const scrambled = characters.map((character) => {
          if (/\s/.test(character)) return character;
          if (resolveLine) return character;
          return glyphs[Math.floor(Math.random() * glyphs.length)];
        }).join('') + Array.from({ length: visibleTailLength }, () => glyphs[Math.floor(Math.random() * glyphs.length)]).join('');
        setRendered(scrambled);
        lastPaint = elapsed;
      }
      if (visibleProgress < 1) frame = window.requestAnimationFrame(tick);
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [text, delay, duration]);

  return <span
    className={`hero-decode ${className || ''}`}
    aria-label={text}
    style={{
      '--hero-decode-duration': `${duration}ms`,
      '--hero-decode-delay': `${delay}ms`,
    }}>
    {rendered}
  </span>;
}

function HeroRollingWords({ words, reducedText, interval = 2000 }) {
  const [reduceMotion, setReduceMotion] = React.useState(() => (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ));
  const [rotation, setRotation] = React.useState({ current: 0, previous: null, active: false });

  React.useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event) => setReduceMotion(event.matches);
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);

  React.useEffect(() => {
    if (reduceMotion || words.length < 2) return undefined;
    let frame = 0;
    const timer = window.setInterval(() => {
      setRotation((state) => ({
        current: (state.current + 1) % words.length,
        previous: state.current,
        active: false,
      }));
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => {
          setRotation((state) => ({ ...state, active: true }));
        });
      });
    }, interval);

    return () => {
      window.clearInterval(timer);
      window.cancelAnimationFrame(frame);
    };
  }, [reduceMotion, words.length, interval]);

  if (reduceMotion) {
    return <span className="hero-rolling-static">{reducedText}</span>;
  }

  const longestWord = words.reduce((longest, word) => (
    word.length > longest.length ? word : longest
  ), words[0] || '');

  return (
    <span className="hero-rolling-words" aria-hidden="true">
      <span className="hero-rolling-sizer">{longestWord}</span>
      {rotation.previous !== null && (
        <span className={`hero-rolling-word hero-rolling-word-out${rotation.active ? ' is-active' : ''}`}>
          {words[rotation.previous]}
        </span>
      )}
      <span className={`hero-rolling-word hero-rolling-word-in${rotation.previous !== null ? ' is-next' : ''}${rotation.active ? ' is-active' : ''}`}>
        {words[rotation.current]}
      </span>
    </span>
  );
}



function PlayMedia({ item }) {
  return <div className="play-media home-scroll-item">
    {item.type === 'video'
      ? <video src={item.src} aria-label={item.alt || 'Play media'} autoPlay muted loop playsInline preload="metadata" />
      : <img src={item.src} alt={item.alt || ''} loading="lazy" decoding="async" />}
  </div>;
}

function PreviewInterestStage({ active, theme }) {
  const canvas = React.useRef(null);
  const field = React.useRef(null);
  React.useEffect(() => {
    const renderer = window.createAsciiInterestField(canvas.current);
    field.current = renderer;
    return () => { renderer.destroy(); field.current = null; };
  }, []);
  React.useEffect(() => { field.current?.setActive(active); }, [active, theme]);
  return <div className="preview-interest-stage" id="preview-interest-artwork" data-interest="cat" data-interest-mode={active ? 'manual' : 'auto'} aria-hidden="true">
    <canvas ref={canvas} className="preview-interest-backdrop" />
  </div>;
}

function PreviewInterestTrigger({ id, label, active, onPreview, onClear, onToggle }) {
  const touchFocus = React.useRef(false);
  return <button type="button" className={`preview-interest-trigger preview-interest-trigger--${id}`}
    data-interest-trigger={id} aria-pressed={active} aria-controls="preview-interest-artwork"
    onPointerDown={event => { touchFocus.current = event.pointerType === 'touch'; }}
    onKeyDown={() => { touchFocus.current = false; }}
    onPointerEnter={event => { if (event.pointerType !== 'touch') onPreview(id); }}
    onPointerLeave={event => { if (event.pointerType !== 'touch') onClear(id); }}
    onFocus={event => { if (event.currentTarget.matches(':focus-visible')) onPreview(id); }}
    onBlur={event => { if (!touchFocus.current || event.relatedTarget) onClear(id); }}
    onClick={event => onToggle(id, event.nativeEvent.pointerType === 'touch' || matchMedia('(hover: none)').matches)}>
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {id === 'cat' ? <><path d="m5 10-1-7 5 3a10 10 0 0 1 6 0l5-3-1 7v5a7 7 0 0 1-14 0Z"/><path d="M8 12h.01M16 12h.01m-5 3 1 1 1-1M3 14l4 1m10 0 4-1"/></>
      : id === 'eye' ? <><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18Z"/></>
      : <><path d="m14 4 6 6-9 9-8 2 2-8Z"/><path d="m12 6 6 6M4 16l4 4M18 3l3 3"/></>}
    </svg>
    <span>{label}</span>
  </button>;
}

function AsciiTerminal() {
  const SiteTopbar = window.SiteTopbar;
  const GlassSurface = window.GlassSurface;
  const [cur, setCur] = React.useState({ x: 0, y: 0, mode: 'default', visible: false });
  const [theme, setTheme] = React.useState(() => {
    return window.getAsciiInitialTheme ? window.getAsciiInitialTheme() : 'light';
  });
  const showChatEntry = false; // 暂时隐藏 AI 入口，恢复时设为 true。
  const [chatOpen, setChatOpen] = React.useState(false);
  const [lang, setLang] = React.useState(() => {
    try { return localStorage.getItem('ascii-lang') === 'en' ? 'en' : 'zh'; } catch { return 'zh'; }
  });
  const [interestPreview, setInterestPreview] = React.useState(null);
  const showInterest = id => setInterestPreview(id);
  const clearInterest = id => setInterestPreview(current => current === id ? null : current);
  const toggleInterest = (id, toggle) => setInterestPreview(current => toggle && current === id ? null : id);
  const [leavingCase, setLeavingCase] = React.useState(null);
  const [returnedFromCase, setReturnedFromCase] = React.useState(() => {
    try {
      const returned = sessionStorage.getItem('ascii-case-return-transition') === '1';
      sessionStorage.removeItem('ascii-case-return-transition');
      return returned;
    } catch (_) { return false; }
  });
  const [cmsContent, setCmsContent] = React.useState(null);
  const dark = theme === 'dark';
  const C = window.getAsciiThemePalette(dark);

  React.useEffect(() => {
    try { localStorage.setItem('ascii-theme', theme); } catch {}
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  React.useEffect(() => {
    if (!window.watchAsciiAutomaticTheme) return undefined;
    return window.watchAsciiAutomaticTheme(setTheme);
  }, []);

  React.useEffect(() => {
    try { localStorage.setItem('ascii-lang', lang); } catch {}
  }, [lang]);

  React.useEffect(() => {
    let active = true;
    const loadContent = () => fetch(window.__STATIC_CONTENT__ ? '/data/site-content.json' : '/api/content', { cache: window.__STATIC_CONTENT__ ? 'default' : 'no-store' })
      .then(response => response.ok ? response.json() : Promise.reject(new Error('Content unavailable')))
      .then(content => { if (active) setCmsContent(content); })
      .catch(() => {});
    loadContent();
    const timer = window.__STATIC_CONTENT__ ? null : window.setInterval(loadContent, 3000);
    const channel = !window.__STATIC_CONTENT__ && 'BroadcastChannel' in window ? new BroadcastChannel('portfolio-content') : null;
    if (channel) channel.onmessage = loadContent;
    return () => {
      active = false;
      window.clearInterval(timer);
      if (channel) channel.close();
    };
  }, []);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame = 0;
    const motion = new Map();
    const animateScrollMotion = () => {
      frame = 0;
      let needsAnotherFrame = false;
      const viewport = Math.max(window.innerHeight || 0, 1);
      root.querySelectorAll('.home-scroll-item').forEach((node) => {
        const state = motion.get(node) || { y: 18, scale: .96, opacity: .42 };
        const rect = node.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (viewport * .93 - rect.top) / (viewport * .62)));
        const targetY = (1 - progress) * 20;
        const targetScale = .96 + progress * .04;
        const targetOpacity = .42 + progress * .58;
        state.y += (targetY - state.y) * .115;
        state.scale += (targetScale - state.scale) * .115;
        state.opacity += (targetOpacity - state.opacity) * .115;
        motion.set(node, state);
        node.style.setProperty('--home-scroll-y', `${state.y.toFixed(2)}px`);
        node.style.setProperty('--home-scroll-scale', state.scale.toFixed(4));
        node.style.setProperty('--home-scroll-opacity', state.opacity.toFixed(3));
        if (Math.abs(targetY - state.y) > .04 || Math.abs(targetScale - state.scale) > .0004 || Math.abs(targetOpacity - state.opacity) > .004) needsAnotherFrame = true;
      });
      if (needsAnotherFrame) frame = window.requestAnimationFrame(animateScrollMotion);
    };
    const requestUpdate = () => { if (!frame) frame = window.requestAnimationFrame(animateScrollMotion); };
    requestUpdate();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  React.useEffect(() => {
    if (!chatOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setChatOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chatOpen]);

  React.useEffect(() => {
    if (!returnedFromCase) return;
    const timer = window.setTimeout(() => setReturnedFromCase(false), 620);
    return () => window.clearTimeout(timer);
  }, [returnedFromCase]);

  const rootRef = React.useRef(null);
  React.useEffect(() => window.setupHomeSceneMotion?.(rootRef.current), [theme]);

  React.useEffect(() => {
    if (!interestPreview) return;
    const closeOnEscape = event => { if (event.key === 'Escape') setInterestPreview(null); };
    const closeOutside = event => { if (!event.target.closest?.('.preview-interest-trigger, .preview-interest-stage')) setInterestPreview(null); };
    const closeOffscreen = () => {
      const trigger = rootRef.current?.querySelector(`[data-interest-trigger="${interestPreview}"]`);
      const rect = trigger?.getBoundingClientRect();
      const stage = rootRef.current?.querySelector('.preview-interest-stage')?.getBoundingClientRect();
      const visible = box => box && box.bottom > 64 && box.top < innerHeight;
      if (!visible(rect) && !visible(stage)) setInterestPreview(null);
    };
    const closeOnWork = event => { if (event.detail === 'work') setInterestPreview(null); };
    rootRef.current?.addEventListener('preview-view-change', closeOnWork);
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('pointerdown', closeOutside);
    window.addEventListener('scroll', closeOffscreen, { passive: true });
    return () => {
      rootRef.current?.removeEventListener('preview-view-change', closeOnWork);
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('pointerdown', closeOutside);
      window.removeEventListener('scroll', closeOffscreen);
    };
  }, [interestPreview]);

  React.useEffect(() => {
    let point = null, frame = 0, settleUntil = 0;
    const modeAt = (x, y) => {
      const target = document.elementFromPoint(x, y);
      if (!target) return 'default';
      if (target.closest('.discovery-preview')) return 'case';
      if (target.closest('input, textarea, [contenteditable="true"]')) return 'text';
      if (target.closest('a, button, select, [role="button"]')) return 'link';
      let node;
      if (document.caretPositionFromPoint) node = document.caretPositionFromPoint(x, y)?.offsetNode;
      else if (document.caretRangeFromPoint) node = document.caretRangeFromPoint(x, y)?.startContainer;
      if (node?.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return 'default';
      // Text ranges exclude the empty part of a paragraph's full-width box.
      const range = document.createRange(); range.selectNodeContents(node);
      return [...range.getClientRects()].some(rect => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) ? 'text' : 'default';
    };
    const paint = now => {
      frame = 0;
      if (!point) return;
      const { x, y } = point, mode = modeAt(x, y);
      setCur(c => c.x === x && c.y === y && c.mode === mode && c.visible ? c : { x, y, mode, visible: true });
      if (now < settleUntil) frame = requestAnimationFrame(paint);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const onLeave = () => {
      point = null; settleUntil = 0; cancelAnimationFrame(frame); frame = 0;
      setCur(c => c.visible ? { ...c, visible: false } : c);
    };
    const onMove = event => {
      if (event.pointerType !== 'mouse') { onLeave(); return; }
      point = { x: event.clientX, y: event.clientY }; schedule();
    };
    const onScroll = () => { if (point) { settleUntil = performance.now() + 600; schedule(); } };
    const onPointerDown = event => { if (event.pointerType !== 'mouse') onLeave(); };
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('scroll', onScroll, { passive: true, capture: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('scroll', onScroll, true);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, []);

  const s = {
    wrap: {
      background: 'transparent',
      color: C.fg,
      fontFamily: 'var(--font-family-mono)',
      fontSize: 'var(--font-size-body)',
      lineHeight: 1.7,
      width: '100%',
      maxWidth: 'none',
      margin: '0 auto',
      minHeight: '100svh',
      padding: 0,
      position: 'relative',
      cursor: 'none',
      transition: 'background-color var(--duration-normal) var(--ease-out), color var(--duration-normal) var(--ease-out)',
    },
    intro: {
      display: 'block',
      gap: 32,
      marginBottom: 0,
      width: '100%',
    },
    bigLine: {
      fontSize: 'clamp(32px, 3.7vw, 43px)', lineHeight: 1.42, color: C.bigFg,
      letterSpacing: -0.3, fontFamily: 'inherit',
      maxWidth: '100%',
    },
    heroLead: {
      display: 'block',
      position: 'relative',
      width: 'fit-content',
      marginBottom: 0,
      fontFamily: 'var(--font-family-editorial)',
      fontWeight: 400,
      fontSize: 32,
      lineHeight: '34px',
      letterSpacing: 0.6,
      textTransform: 'none',
      color: C.bigFg,
    },
    heroBody: {
      display: 'block',
      fontSize: 18,
      fontWeight: 400,
      lineHeight: '19px',
      letterSpacing: '-0.3px',
      color: C.fg,
      maxWidth: 374,
    },
    dim: { color: C.dim },
    accent: { color: C.accent },
    sectionTitle: {
      color: C.faint, fontSize: 11, letterSpacing: 1.5,
      marginTop: 40, marginBottom: 16, textTransform: 'uppercase',
    },
    row: {
      display: 'grid', gridTemplateColumns: '60px 1fr 90px 80px',
      padding: '8px 0', color: C.fg,
    },
    link: {
      color: C.fg, textDecoration: 'none',
      paddingBottom: 1,
    },
    footer: {
      position: 'relative', margin: 0, padding: '36px var(--page-gutter)', flex: 'none',
      color: C.faint, fontSize: 11,
      display: 'flex', justifyContent: 'center', textAlign: 'center',
    },
    prompt: { color: C.green, marginRight: 6 },
    // Chat 对话框（由底部按钮弹出）
    chatDock: {
      width: 320,
      maxWidth: '100%',
      background: C.chatBg,
      border: `1px solid ${C.line}`,
      fontSize: 12,
      color: C.chipText,
      boxShadow: dark ? '0 12px 40px rgba(0,0,0,0.55)' : '0 12px 40px rgba(60,50,30,0.2)',
      borderRadius: 2,
    },
    chatHead: {
      display: 'flex', justifyContent: 'space-between',
      padding: '8px 12px', borderBottom: `1px dashed ${C.line}`,
      color: C.faint, fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase',
    },
    chatBody: { padding: '12px 14px', lineHeight: 1.55 },
    chatInput: {
      borderTop: `1px dashed ${C.line}`, padding: '10px 12px',
      color: C.mute, display: 'flex', alignItems: 'center', gap: 6,
    },
  };

  const copy = {
    en: {
      heroLead: "Hi, I’m Super Lee.",
      heroBodyLines: [
        'AI-Native designer.',
        'I explore the fusion of AI\nand taste, shaping a distinct\naesthetic for digital products.',
      ],
      creativePrefix: 'My creative drive comes from ',
      creativeWords: ['curiosity', 'reading', 'travel', 'reflection'],
      creativeReduced: 'curiosity, reading, travel, and reflection',
      creativeSuffix: '.',
      worksTitle: 'Work',
      writingTitle: 'writing',
      labTitle: 'lab',
      labBody: 'a place for half-baked ideas, generative toys, and tiny tools.',
      works: [
        { n: '01', t: 'Huolala', y: '2025', k: 'product', pat: PATTERNS[0], img: 'assets/works/01-harbor.jpg', href: 'work-huolala.html' },
        { n: '02', t: 'Pimax', y: '2025', k: 'product', pat: PATTERNS[1], img: 'assets/works/02-spatial.jpg', href: 'work-pimax.html' },
        { n: '03', t: 'AI OS Concept', y: '2024', k: 'concept', pat: PATTERNS[2], img: 'assets/works/03-zixiang.jpg' },
        { n: '04', t: 'OPPO', y: '2024', k: 'product', pat: PATTERNS[3], img: 'assets/works/04-quiet.jpg' },
      ],
    },
    zh: {
      heroLead: "Hi, I’m Super Lee.",
      heroBodyLines: [
        'AI-Native designer.',
        '我正在探索 AI 与品味的融合，\n塑造独特的数字产品审美。',
      ],
      creativePrefix: '我的创作动力，源于',
      creativeWords: ['好奇', '阅读', '旅行', '思考'],
      creativeReduced: '好奇、阅读、旅行、思考',
      creativeSuffix: '。',
      worksTitle: 'Work',
      writingTitle: 'writing',
      labTitle: 'lab',
      labBody: '一个放半成品想法、生成式玩具和微型工具的地方。',
      works: [
        { n: '01', t: '货拉拉', y: '2025', k: 'product', pat: PATTERNS[0], img: 'assets/works/01-harbor.jpg', href: 'work-huolala.html' },
        { n: '02', t: 'Pimax', y: '2025', k: 'product', pat: PATTERNS[1], img: 'assets/works/02-spatial.jpg', href: 'work-pimax.html' },
        { n: '03', t: 'ai os 概念探索', y: '2024', k: 'concept', pat: PATTERNS[2], img: 'assets/works/03-zixiang.jpg' },
        { n: '04', t: 'oppo', y: '2024', k: 'product', pat: PATTERNS[3], img: 'assets/works/04-quiet.jpg' },
      ],
    },
  };
  const text = copy[lang] || copy.en;
  const managedWorks = cmsContent && Array.isArray(cmsContent.works)
    ? cmsContent.works
    : [{ id: '02' }, { id: '01' }, ...[{"id": "uv-print", "title": "UV Printing Creation Tool", "titleZh": "UV 打印创作工具", "href": "work-uv-print.html"}, {"id": "uvpinter", "title": "uvpinter", "titleZh": "uvpinter", "href": "work-uvpinter.html"}]];
  const selectedWorks = managedWorks.map((managed, index) => {
    const id = managed.id;
    const work = text.works.find(item => item.n === id) || {};
    return {
      ...work,
      n: id,
      pat: work.pat || PATTERNS[index % PATTERNS.length],
      t: (lang === 'zh' && managed.titleZh) || managed.title || work.t || 'New case',
      placeholder: managed.placeholder && !managed.href && id !== 'freight-ai',
      href: managed.href || (id === 'freight-ai' ? 'work-freight-ai.html' : work.href) || '#',
      cover: managed.cover || (id === 'uv-print' ? { src: 'assets/works/uv-print/home-cover.jpg', type: 'image' } : null),
      img: `assets/home/${id === '02' ? 'pimax-screen' : 'huolala'}.webp`,
      description: managed.description || (id === '02'
        ? (lang === 'zh' ? '智能灯串的数字体验设计' : 'A smart light string experience.')
        : id === '01'
          ? (lang === 'zh' ? '让货运出行更简单的产品设计' : 'A simpler way to move goods.')
          : ''),
    };
  });

  const writings = [
    ['On the slow web', '6 min', '2025.03'],
    ['设计系统不是 UI kit', '9 min', '2024.11'],
    ['Designing for cursors', '4 min', '2024.06'],
  ];

  const cursorBlock = window.getSiteCursorStyle(cur, C, dark);

  /** 同页 #锚点：显式滚动（#works / #writing / …） */
  const onNavClick = (href) => (e) => {
    if (!href.startsWith('#') || href.length < 2) return;
    const id = href.slice(1);
    const el = document.getElementById(id) || document.querySelector(`[id="${CSS.escape(id)}"]`);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    try {
      window.history.replaceState(null, '', href);
    } catch (_) {}
  };

  // 作品详情保留原生链接语义；点击时才接管，留出一小段“卡片进入页面”的过渡。
  const onWorkClick = (href) => (e) => {
    if (!href || href === '#' || leavingCase) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    setLeavingCase(href);
    try { sessionStorage.setItem('ascii-case-transition', '1'); } catch (_) {}
    window.setTimeout(() => { window.location.assign(href); }, 430);
  };

  return (
    <div ref={rootRef} className="home-discovery-page" data-preview-lang={lang} data-interest={interestPreview || undefined} style={s.wrap}>
      <style>{`
        @keyframes cursor-blink { 0%,50%{opacity:1} 50.01%,100%{opacity:0} }
        @keyframes cur-pulse { 0%,50%{opacity:1} 50.01%,100%{opacity:0.25} }
        @keyframes ascii-caret-blink { 0%, 48% { opacity: 1; } 50%, 100% { opacity: 0.22; } }
        @keyframes avatar-float-up {
          from { opacity: 0; transform: translate3d(-12px, 34px, 0) scale(.72); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
        }
        .hero-avatar {
          position: absolute;
          left: min(calc(100% + 18px), calc(100vw - 132px));
          bottom: 6px;
          z-index: 5;
          width: clamp(86px, 8.4vw, 104px);
          aspect-ratio: 1;
          border-radius: 50%;
          overflow: hidden;
          opacity: 0;
          pointer-events: none;
          transform: translate3d(-12px, 34px, 0) scale(.72);
          transform-origin: 34% 82%;
          will-change: transform, opacity;
          backface-visibility: hidden;
        }
        .hero-lead:hover .hero-avatar {
          opacity: 1;
          transform: translate3d(0, 0, 0) scale(1);
          animation: avatar-float-up 620ms cubic-bezier(.16,1,.3,1) both;
        }
        .hero-avatar img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center 34%;
        }
        @keyframes hero-decode-reveal {
          from { opacity: 0; filter: blur(8px); transform: translate3d(0, .82em, 0); }
          58% { opacity: .96; filter: blur(8px); transform: translate3d(0, .12em, 0); }
          to { opacity: 1; filter: blur(0); transform: translate3d(0, 0, 0); }
        }
        .hero-decode {
          display: block;
          width: fit-content;
          opacity: 0;
          white-space: nowrap;
          will-change: transform, filter, opacity;
          backface-visibility: hidden;
          animation: hero-decode-reveal var(--hero-decode-duration, 780ms) cubic-bezier(.16,1,.3,1) var(--hero-decode-delay, 0ms) both;
        }
        .hero-decode-body {
          max-width: 100%;
          white-space: normal;
          text-wrap: pretty;
        }
        .hero-creative-line {
          display: flex;
          align-items: baseline;
          flex-wrap: wrap;
          width: fit-content;
          max-width: 100%;
        }
        .hero-creative-prefix {
          display: inline-block;
          white-space: pre-wrap;
        }
        .hero-rolling-words {
          position: relative;
          display: inline-grid;
          overflow: hidden;
          vertical-align: bottom;
          color: ${C.bigFg};
          white-space: nowrap;
        }
        .hero-rolling-sizer {
          grid-area: 1 / 1;
          visibility: hidden;
          pointer-events: none;
        }
        .hero-rolling-word {
          grid-area: 1 / 1;
          transition-property: transform, opacity, filter;
          transition-duration: 420ms;
          transition-timing-function: cubic-bezier(.16,1,.3,1);
          will-change: transform, opacity, filter;
        }
        .hero-rolling-word-in.is-next {
          opacity: 0;
          filter: blur(5px);
          transform: translate3d(0, .72em, 0);
        }
        .hero-rolling-word-in.is-next.is-active {
          opacity: 1;
          filter: blur(0);
          transform: translate3d(0, 0, 0);
        }
        .hero-rolling-word-out {
          opacity: 1;
          filter: blur(0);
          transform: translate3d(0, 0, 0);
        }
        .hero-rolling-word-out.is-active {
          opacity: 0;
          filter: blur(4px);
          transform: translate3d(0, -.55em, 0);
        }
        .hero-visually-hidden {
          position: absolute;
          width: 1px;
          height: 1px;
          padding: 0;
          margin: -1px;
          overflow: hidden;
          clip: rect(0, 0, 0, 0);
          white-space: nowrap;
          border: 0;
        }
        /* 自定义光标：图片与链接触发区不显系统手型/箭头 */
        img, a, button { cursor: none !important; }
        #about, #works, #writing, #lab, #contact {
          scroll-margin-top: 80px;
        }
        .selected-works-dots {
          animation: selected-works-twinkle var(--dot-duration) ease-in-out var(--dot-delay) infinite alternate;
        }
        @keyframes selected-works-twinkle {
          from { opacity: var(--dot-min-opacity); }
          to { opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .selected-works-dots { animation: none; }
        }
        .work-bento {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 40px;
        }
        .work-card {
          min-width: 0;
          min-height: 0;
          isolation: isolate;
          transition: none;
        }
        .work-card.is-leaving {
          position: relative;
          z-index: 3;
          transform: scale(1.035);
          transition: transform 430ms cubic-bezier(.2,.8,.2,1), opacity 260ms ease;
        }
        .work-bento.is-transitioning .work-card:not(.is-leaving) {
          opacity: .38;
          transform: scale(.988);
          transition: transform 430ms cubic-bezier(.2,.8,.2,1), opacity 260ms ease;
        }
        @keyframes work-grid-return {
          from { opacity: 0; transform: translate3d(0, 16px, 0) scale(.984); filter: blur(2px); }
          to { opacity: 1; transform: translate3d(0, 0, 0) scale(1); filter: blur(0); }
        }
        .work-bento.is-returning .work-card {
          animation: work-grid-return 540ms cubic-bezier(.16,1,.3,1) both;
        }
        .work-bento.is-returning .work-card:nth-child(2) { animation-delay: 45ms; }
        .work-bento.is-returning .work-card:nth-child(3) { animation-delay: 80ms; }
        .work-bento.is-returning .work-card:nth-child(4) { animation-delay: 115ms; }
        .case-transition-veil {
          position: fixed;
          inset: 0;
          z-index: 180;
          pointer-events: none;
          opacity: 0;
          background: ${C.bg};
          transition: opacity 300ms cubic-bezier(.22,.61,.36,1) 110ms;
        }
        .case-transition-veil.is-visible { opacity: 1; }
        .case-transition-veil::after {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, transparent 0 14%, ${C.bg} 68%);
          opacity: .78;
        }
        @media (prefers-reduced-motion: reduce) {
          .work-tile {
            transform: none !important;
            transition: box-shadow .2s ease !important;
          }
          .work-card, .work-card.is-leaving,
          .work-bento.is-transitioning .work-card:not(.is-leaving),
          .case-transition-veil { transition: none !important; transform: none !important; }
          .work-bento.is-returning .work-card { animation: none; }
          .hero-avatar,
          .hero-lead:hover .hero-avatar,
          .hero-decode {
            animation: none;
            transform: none;
            clip-path: none;
            opacity: 1;
            filter: none;
            transition: opacity .16s ease;
          }
          .hero-rolling-word { transition: none; }
        }
      `}</style>

      <SiteTopbar
        compactHero
        logo={<HeroPortraitBadge />}
        brand="Super lee"
        dark={dark}
        theme={theme}
        setTheme={setTheme}
        lang={lang}
        setLang={setLang}
        homeHrefPrefix=""
        anchorClickFactory={onNavClick}
      />

      <nav className="preview-section-nav" aria-label={lang === 'zh' ? '页面导航' : 'Page navigation'} data-view="work">
        <GlassSurface className="home-section-tabs" controlCount={2}>
        <span className="preview-nav-indicator" aria-hidden="true" />
        <a className="site-liquid-button" href="#works" data-preview-nav="work" aria-label="Work" aria-current="page" aria-controls="case-gallery">
          <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>
          <span>Work</span>
        </a>
        <a className="site-liquid-button" href="#about" data-preview-nav="about" aria-label="About" aria-controls="preview-about-content">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4 19a8 8 0 0 1 16 0c0 2-16 2-16 0Z"/></svg>
          <span>About</span>
        </a>
        </GlassSurface>
      </nav>

      <div className="preview-scroll-track" id="works">
      <div className="preview-stage">
      <section className="preview-first-screen">
      <AsciiHeroSection lang={lang}>
        <div style={s.intro}>
          <div>
            <div className="preview-intro-layout" style={s.bigLine}>
              <span className="hero-lead" style={s.heroLead}>
                <HeroDecodeText key={`lead-${lang}`} text={text.heroLead} className="hero-decode-lead" delay={0} duration={520} />
                <HeroDecodeText key={`role-${lang}`} text={text.heroBodyLines[0]} className="hero-decode-role" delay={190} duration={520} />
              </span>
              <span className="hero-description" style={s.heroBody}>
                {text.heroBodyLines.slice(1).map((line, index) => <HeroDecodeText
                  key={`body-${lang}-${index}`}
                  text={line}
                  className="hero-decode-body"
                  delay={380 + index * 190}
                  duration={520}
                />)}

              </span>
            </div>
          </div>
        </div>
      </AsciiHeroSection>

      <window.WorkDiscovery works={selectedWorks} lang={lang} theme={theme} onOpen={onWorkClick} />
      </section>
      <div className="preview-stories" aria-label={lang === 'zh' ? '关于我' : 'About me'}>
        <section className="preview-story-panel preview-about" id="preview-about-content" aria-labelledby="preview-about-heading">
          <div className="preview-about-copy">
            <header className="preview-about-header">
              <h2 id="preview-about-heading"><picture>
                <source media="(prefers-reduced-motion: reduce)" srcSet="assets/home/about-title.svg" />
                <img className="preview-about-title" src="assets/home/about-title-animated.svg" width="228" height="52" alt="About" />
              </picture></h2>
            </header>
            <section className="preview-about-bio" aria-labelledby="preview-bio-heading">
              <h3 id="preview-bio-heading">{lang === 'zh' ? '个人介绍' : 'Introduction'}</h3>
              <div className="preview-about-bio-copy">
              <p>{lang === 'zh' ? '我是一名拥有 10 年工作经验的资深 UI 设计师，曾在货拉拉、OPPO、美图与 Atomform 工作。' : 'I’m a senior UI designer with 10 years of experience, having worked at Huolala, OPPO, Meitu and Atomform.'}</p>
              <p>{lang === 'zh' ? '擅长 UI 视觉设计与动效设计，关注界面的视觉表达，以及操作中细腻、连贯的体验。' : 'I specialise in UI visual and motion design, with a focus on visual expression and thoughtful, fluid interactions.'}</p>
              <p>{lang === 'zh' ? '具备与 AI 协作、将完整设计案例落地的实践经验，让交互构想与体验设计成为可操作的产品。' : 'I have hands-on experience delivering complete projects with AI, turning interaction ideas and experience design into working products.'}</p>
              </div>
            </section>
            <section className="preview-about-background" aria-labelledby="preview-background-heading">
              <h3 id="preview-background-heading">{lang === 'zh' ? '工作经历' : 'Background'}</h3>
              <ul>{PREVIEW_WORK_HISTORY.map(job => <li key={job.company}>
                <span className="preview-background-company">{job.company}</span>
                <span className="preview-background-role">{lang === 'zh' ? job.roleZh : job.roleEn}</span>
                <span className="preview-background-dates" aria-label={job.dates ? undefined : (lang === 'zh' ? '任职时间待补充' : 'Dates to be added')}>{job.dates || '—'}</span>
              </li>)}</ul>
            </section>
            <section className="preview-interests" aria-labelledby="preview-interests-heading">
              <h3 id="preview-interests-heading">{lang === 'zh' ? '工作之外' : 'Outside work'}</h3>
              <div className="preview-interests-copy">
                <p>{lang === 'zh' ? '喜欢的东西，都跟好奇心有关。' : 'The things I love are all connected by curiosity.'}</p>
                <p>{lang === 'zh' ? '我养了两只好奇心很强的' : 'I live with two very curious '}
                  <PreviewInterestTrigger id="cat" label={lang === 'zh' ? '猫' : 'cats'} active={interestPreview === 'cat'} onPreview={showInterest} onClear={clearInterest} onToggle={toggleInterest}/>
                  {lang === 'zh' ? '。' : '.'}
                </p>
                <p>{lang === 'zh' ? '我喜欢' : 'I enjoy '}
                  <PreviewInterestTrigger id="eye" label={lang === 'zh' ? '旅行' : 'travelling'} active={interestPreview === 'eye'} onPreview={showInterest} onClear={clearInterest} onToggle={toggleInterest}/>
                  {lang === 'zh' ? '，了解不同文化。' : ' and learning about different cultures.'}
                </p>
                <p>{lang === 'zh' ? '还喜欢跟' : 'I also love '}
                  <PreviewInterestTrigger id="coffee" label={lang === 'zh' ? '创作' : 'creative activities'} active={interestPreview === 'coffee'} onPreview={showInterest} onClear={clearInterest} onToggle={toggleInterest}/>
                  {lang === 'zh' ? '相关的活动，例如写作，辩论，设计。' : ' such as writing, debating and design.'}
                </p>
              </div>
            </section>
          </div>
          <PreviewInterestStage active={interestPreview} theme={theme}/>
        </section>
      </div>
      </div>
      </div>
      <div className={`case-transition-veil${leavingCase ? ' is-visible' : ''}`} aria-hidden="true" />

      <window.SiteCopyright style={s.footer} />

      {/* 底部正中：简化图标，点击打开对话 */}
      {showChatEntry && <button
        type="button"
        aria-label="打开 ask-bot 对话"
        aria-expanded={chatOpen}
        onClick={() => setChatOpen(true)}
        style={{
          position: 'fixed',
          left: '50%',
          bottom: 28,
          transform: 'translateX(-50%)',
          zIndex: 95,
          width: 46,
          height: 46,
          borderRadius: '50%',
          border: `1px solid ${C.line}`,
          background: C.chatBg,
          color: C.green,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 0,
          boxShadow: dark ? '0 6px 24px rgba(0,0,0,0.45)' : '0 6px 20px rgba(60,50,30,0.12)',
        }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden>
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
      </button>}

      {showChatEntry && chatOpen && (
        <div
          role="presentation"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 150,
            background: dark ? 'rgba(0,0,0,0.55)' : 'rgba(40,35,28,0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}
          onClick={() => setChatOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ask-bot-title"
            style={s.chatDock}
            onClick={(e) => e.stopPropagation()}>
            <div style={{ ...s.chatHead, alignItems: 'center' }}>
              <span id="ask-bot-title">ask-bot.sh</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span>● online</span>
                <button
                  type="button"
                  aria-label="关闭"
                  onClick={() => setChatOpen(false)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: C.mute,
                    fontSize: 18,
                    lineHeight: 1,
                    padding: '0 4px',
                    cursor: 'none',
                    fontFamily: 'inherit',
                  }}>
                  ×
                </button>
              </span>
            </div>
            <div style={s.chatBody}>
              <span style={s.prompt}>bot&gt;</span>
              <span> I'm SuperLee. This bot is trained on this site. Ask about projects, process, or just say hello.</span>
            </div>
            <div style={s.chatInput}>
              <span style={{ color: C.green }}>you&gt;</span>
              <span>type a question…</span>
              <span style={{
                display: 'inline-block', width: 7, height: 12, background: C.green,
                animation: 'cursor-blink 1s steps(1) infinite', marginLeft: 2,
              }} />
            </div>
          </div>
        </div>
      )}

      {/* Custom block cursor */}
      <div className="discovery-site-cursor" style={{ ...cursorBlock, opacity: cur.mode === 'case' ? 0 : cursorBlock.opacity }} />

    </div>
  );
}

window.AsciiTerminal = AsciiTerminal;
