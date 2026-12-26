import { readdir, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';

// Remove only archived variants matching a known naming convention and not
// referenced by any published JS/HTML/JSON/CSS. Originals stay in source.
export async function pruneStatic(out) {
  const text = [];
  const walk = async (dir) => {
    for (const e of await readdir(dir, {withFileTypes:true})) {
      const p = join(dir,e.name);
      if (e.isDirectory()) await walk(p);
      else if (/\.(html|js|jsx|mjs|css|json|svg|tsx)$/i.test(e.name)) text.push(await readFile(p,'utf8'));
    }
  };
  // Retain the original vendor and JSX for the editor in source. Published pages
  // use compiled, hashed scripts and share a single precompiled case component.
  await walk(out);
  const references = text.join('\n');
  let removed = 0;
  const dir = join(out,'assets/works/uv-print');
  for (const file of await readdir(dir)) {
    if (/^(?:print-interfaces-.+|control-demo(?:-.+)?)\.mp4$/.test(file) && !references.includes(file)) {
      await rm(join(dir,file)); removed++;
    }
  }
  // These Plan B files are exact duplicates or have no entry point in production.
  for (const path of ['components/PlanBCaseWorkTile.jsx','components/PlanBWorkGlassLens.jsx','frames/planb-home.jsx','frames/planb.js','styles/planb-home.css','styles/planb.css']) {
    if (!references.includes(path) && !references.includes(path.split('/').pop())) {
      await rm(join(out,path), {force:true}); removed++;
    }
  }
  // Babel is a build dependency, not a browser dependency. Existing demos have
  // no references to this vendor file, and compiled pages no longer load it.
  if (!references.includes('vendor/babel.min.js')) {
    await rm(join(out,'vendor/babel.min.js'), {force:true}); removed++;
  }
  console.log('Removed archived deployment-only files:',removed);
}
