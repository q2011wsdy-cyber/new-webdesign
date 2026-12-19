// Rasterize the current same-origin animation without changing its playback or input.
// WorkGlassLens consumes this canvas using its existing live-canvas texture path.
(() => {
  const htmlProperties = (
    'display position top right bottom left width height min-width min-height max-width max-height box-sizing ' +
    'margin-top margin-right margin-bottom margin-left padding-top padding-right padding-bottom padding-left ' +
    'border-top border-right border-bottom border-left border-radius box-shadow background color opacity visibility ' +
    'overflow-x overflow-y z-index transform transform-origin translate rotate scale filter clip-path ' +
    'flex flex-direction flex-wrap order align-items align-self justify-content justify-self align-content gap ' +
    'grid-template-columns grid-template-rows grid-column grid-row place-items ' +
    'font-family font-size font-weight font-style line-height letter-spacing text-align white-space text-decoration ' +
    'object-fit object-position vertical-align appearance'
  ).split(' ');
  const svgProperties = (
    'display visibility opacity color fill fill-opacity fill-rule stroke stroke-width stroke-opacity ' +
    'stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset'
  ).split(' ');
  const assets = new Map();
  const toDataURL = url => {
    if (!assets.has(url)) {
      assets.set(url, fetch(url).then(response => {
        if (!response.ok) throw Error('Unable to load lens artwork');
        return response.blob();
      }).then(blob => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      })).catch(() => null));
    }
    return assets.get(url);
  };

  function styleText(style, properties) {
    return properties.map(property => {
      const value = style.getPropertyValue(property);
      return value ? `${property}:${value};` : '';
    }).join('');
  }

  window.createEmbeddedLensSource = function (frame) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 0;
    const context = canvas.getContext('2d');
    const inlined = new Map();
    let pending = false;

    async function update() {
      if (pending || !context) return false;
      const doc = frame.contentDocument;
      const view = frame.contentWindow;
      if (!doc?.body || !view || !frame.clientWidth || !frame.clientHeight) return false;
      pending = true;
      try {
        const images = Array.from(doc.body.querySelectorAll('img'));
        await Promise.all(images.map(async image => {
          const url = image.currentSrc || image.src;
          if (url && !inlined.has(url)) inlined.set(url, await toDataURL(url));
        }));
        const rules = [];
        let index = 0;
        const clone = (source, isRoot = false) => {
          if (source.nodeType === 3) return source.cloneNode();
          if (source.nodeType !== 1 || ['SCRIPT', 'STYLE', 'LINK'].includes(source.tagName)) return null;
          const style = view.getComputedStyle(source);
          if (!isRoot && style.display === 'none') return null;
          const svgChild = source.namespaceURI === 'http://www.w3.org/2000/svg' && source.localName !== 'svg';
          const copy = isRoot ? doc.createElement('div') : source.tagName === 'CANVAS' ? doc.createElement('img') : source.cloneNode(false);
          const inlineStyle = copy.getAttribute('style') || '';
          copy.setAttribute('style', `${inlineStyle};${styleText(style, svgChild ? svgProperties : htmlProperties)}animation:none;transition:none;`);
          if (!svgChild && source.namespaceURI !== 'http://www.w3.org/2000/svg') {
            const marker = `lens-${index++}`;
            for (const pseudo of ['::before', '::after']) {
              const computed = view.getComputedStyle(source, pseudo);
              if (computed.content !== 'none' && computed.content !== 'normal' && computed.display !== 'none') {
                copy.setAttribute('data-lens-copy', marker);
                rules.push(`[data-lens-copy="${marker}"]${pseudo}{content:${computed.content};${styleText(computed, htmlProperties)}animation:none;transition:none;}`);
              }
            }
          }
          if (source.tagName === 'IMG') {
            const data = inlined.get(source.currentSrc || source.src);
            copy.removeAttribute('srcset');
            if (data) copy.setAttribute('src', data);
            else copy.removeAttribute('src');
          }
          if (source.tagName === 'CANVAS') {
            copy.setAttribute('src', source.toDataURL());
          }
          for (const child of source.childNodes) {
            const cloned = clone(child);
            if (cloned) copy.appendChild(cloned);
          }
          return copy;
        };

        const width = frame.clientWidth;
        const height = frame.clientHeight;
        const body = clone(doc.body, true);
        const markup = new XMLSerializer().serializeToString(body);
        const stylesheet = rules.length ? `<style>${rules.join('')}</style>` : '';
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${stylesheet}<foreignObject width="100%" height="100%">${markup}</foreignObject></svg>`;
        const image = new Image();
        image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        await image.decode();
        if (!frame.isConnected || frame.contentDocument !== doc) return false;
        const density = Math.min(devicePixelRatio || 1, 2, 1800 / Math.max(width, height));
        const pixelWidth = Math.round(width * density), pixelHeight = Math.round(height * density);
        if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
          canvas.width = pixelWidth;
          canvas.height = pixelHeight;
        }
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return true;
      } catch (_) {
        return false;
      } finally {
        pending = false;
      }
    }
    return { canvas, update };
  };
})();
