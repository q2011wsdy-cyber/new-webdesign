import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join, basename, extname } from 'node:path';
import { createHash } from 'node:crypto';
import vm from 'node:vm';

// Use the same project's existing Babel version at build time; retain JSX source
// and all CSS, animation parameters and interaction logic unchanged.
export async function optimizeStatic(out) {
  const context = vm.createContext({ console });
  vm.runInContext(await readFile(join(out, 'vendor/babel.min.js'), 'utf8'), context);
  const babel = context.Babel;
  const generated = join(out, 'compiled');
  await mkdir(generated, { recursive: true });
  const scriptCache = new Map();
  const compile = async (source, label, presets) => {
    const key = createHash('sha256').update(JSON.stringify(presets)).update(source).digest('hex').slice(0, 16);
    const filename = `${label.replace(/[^a-zA-Z0-9_-]/g, '-')}-${key}.js`;
    if (!scriptCache.has(filename)) {
      const result = babel.transform(source, { filename: label + '.jsx', presets, sourceType: 'script', compact: true, comments: false });
      await writeFile(join(generated, filename), result.code + '\n');
      scriptCache.set(filename, result.code.length);
    }
    return 'compiled/' + filename;
  };
  for (const file of await readdir(out)) {
    if (!file.endsWith('.html')) continue;
    const path = join(out, file);
    let html = await readFile(path, 'utf8');
    html = html.replace(/^[ \t]*<link[^>]+(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>[^\S\n]*\n?/gm, tag =>
      /rel="stylesheet"/.test(tag) ? '  <link rel="stylesheet" href="assets/fonts/jetbrains-mono.css">\n' : '');
    const scripts = [...html.matchAll(/<script\b([^>]*\btype=["']text\/babel["'][^>]*)>([\s\S]*?)<\/script>/gi)];
    if (scripts.length) {
      // Classic scripts originally run while parsing. Babel scripts originally
      // run after parsing in document order; defer preserves that dependency order.
      for (let i = 0; i < scripts.length; i++) {
        const [whole, attrs, inline] = scripts[i];
        const src = attrs.match(/\bsrc=["']([^"']+)["']/i)?.[1]?.split('?')[0];
        const explicit = attrs.match(/\bdata-presets=["']([^"']+)["']/i)?.[1];
        const presets = explicit ? explicit.split(',').map(x => x.trim()) : ['react', 'env'];
        const code = src ? await readFile(join(out, src), 'utf8') : inline;
        const label = src ? basename(src, extname(src)) : basename(file, '.html') + '-boot-' + i;
        const compiled = await compile(code, label, presets);
        html = html.replace(whole, `<script defer src="${compiled}"></script>`);
      }
      html = html.replace(/^[ \t]*<script src="vendor\/babel\.min\.js"><\/script>[^\S\n]*\n?/gm, '');
    }
    await writeFile(path, html);
  }
  console.log(`Precompiled ${scriptCache.size} scripts; local JetBrains Mono enabled.`);
}
