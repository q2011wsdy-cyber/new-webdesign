"""Create delivery variants while retaining full-resolution source files.
Run with Python 3 and Pillow installed; conversion is not required during deployment."""
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageOps
import re, base64, json
from concurrent.futures import ThreadPoolExecutor

root = Path('.')
covers = root / 'assets/works/preview-covers'
def save_exact(im, dest, original_size=None):
    im = im.convert('RGBA')
    opts = {k: im.info[k] for k in ('icc_profile','exif') if k in im.info}
    im.save(dest, 'WEBP', lossless=True, exact=True, method=4, **opts)
    actual = Image.open(dest).convert('RGBA')
    assert actual.size == im.size and actual.tobytes() == im.tobytes(), dest
    if original_size is not None and dest.stat().st_size >= original_size*.90:
        dest.unlink()
        return False
    return True
def cover_variant(task):
    p,w=task
    im=Image.open(p)
    target=p.with_name(p.stem+f'-{w}.webp')
    icc=im.info.get('icc_profile')
    im=im.convert('RGBA').resize((w, round(im.height*w/im.width)),Image.Resampling.LANCZOS)
    if icc:im.info['icc_profile']=icc
    save_exact(im,target)
    print('cover',target.name,target.stat().st_size,flush=True)
with ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(cover_variant, [(p,w) for p in covers.glob('*.png') for w in (1280,2048)]))

# Exact full-resolution RGB(A) conversion for images actually referenced by the
# case data or HTML. Keep the original if WebP does not save meaningful space.
targets = [root/'work-pimax.html', root/'frames/work-harbor-page.jsx',
           root/'frames/uvpinter-case-data.js', root/'frames/freight-ai-case-data.js',
           root/'frames/huolala-freight-extension.js', root/'frames/uv-print-case-data.js']
paths=set()
for f in targets:
    for name in re.findall(r'assets/[\w./%\-\u0080-\uffff]+\.(?:png|jpg|jpeg)', f.read_text(),re.I):
        p=Path(name)
        if p.is_file() and p.stat().st_size>=100000:
            paths.add(p)
def convert(p):
    out=p.with_name(p.stem+'-lossless.webp')
    im=Image.open(p)
    if save_exact(im,out,p.stat().st_size):
        print('case',str(p),p.stat().st_size,'->',out.stat().st_size,flush=True)
        return str(p),str(out)
    return None
with ThreadPoolExecutor(max_workers=3) as pool:
    mapping=dict(x for x in pool.map(convert, sorted(paths)) if x)
for f in targets:
    text=f.read_text()
    for a,b in mapping.items():
        text=text.replace(a,b)
    f.write_text(text)
# Move the embedded *fallback* image copies out of initial HTML; they retain
# exact encoded pixels and are requested only if a primary asset fails.
p=Path('work-huolala.html')
s=p.read_text()
pattern=r'(<script type="application/json" id="huolala-pricing-media">)\s*(.*?)\s*(</script>)'
match=re.search(pattern,s,re.S)
backup=Path('assets/works/huolala-story/fallback-v2');backup.mkdir(exist_ok=True)
payload=json.loads(match.group(2))
for key,value in payload.items():
    if not value.startswith('data:image/'):continue
    mime,data=value.split(',',1)
    ext='png' if 'image/png' in mime else 'jpg'
    original=base64.b64decode(data)
    im=Image.open(BytesIO(original))
    dest=backup/f'{key}.webp'
    if not save_exact(im,dest,len(original)):
        dest=backup/f'{key}.{ext}';dest.write_bytes(original)
    payload[key]=str(dest)
p.write_text(s[:match.start()]+match.group(1)+'\n'+json.dumps(payload,separators=(',',':'))+'\n  '+match.group(3)+s[match.end():])
Path('data/v2-image-map.json').write_text(json.dumps(mapping,indent=2))
