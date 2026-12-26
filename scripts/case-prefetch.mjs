// Generate a small, deployment-specific resource map from the final HTML.
// The browser never guesses hashed script filenames or downloads case videos.
import { readFile, writeFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const firstImages = {
  'work-pimax.html': 'assets/works/pimax/img-2-lossless.webp',
  'work-uv-print.html': 'assets/works/uv-print/case-06.jpg',
  'work-uvpinter.html': 'assets/works/uvpinter/workspace-monitor-2k-lossless.webp',
};

export async function buildCasePrefetch(out) {
  const pages = ['work-huolala.html', 'work-pimax.html', 'work-uv-print.html', 'work-uvpinter.html', 'work-freight-ai.html'];
  const homePath = join(out, 'index.html');
  const home = await readFile(homePath, 'utf8');
  const resources = html => [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"]+)"[^>]*>/gi)]
    .map(match => match[1]).filter(url => /^(?:compiled|frames|components|vendor|styles|assets\/fonts)\/[\w./-]+\.(?:js|css)(?:\?[^"<>]*)?$/.test(url));
  const homeResources = new Set(resources(home));
  const manifest = {};
  for (const page of pages) {
    const html = await readFile(join(out, page), 'utf8');
    const paths = [...new Set([page, ...resources(html).filter(url => !homeResources.has(url)), firstImages[page]].filter(Boolean))];
    manifest['/' + page] = await Promise.all(paths.map(async url => ({
      url: '/' + url,
      bytes: (await stat(join(out, url.split('?')[0]))).size,
      kind: url === page ? 'document' : url === firstImages[page] ? 'image' : 'code',
    })));
  }
  const source = await readFile(new URL('../components/CasePrefetch.js', import.meta.url), 'utf8');
  const script = source.replace('/* BUILD_MANIFEST */ null', JSON.stringify(manifest));
  await writeFile(homePath, home.replace('</body>', '<script>\n' + script + '\n</script>\n</body>'));
  console.log('Generated case prefetch map:', pages.length, 'pages');
}
