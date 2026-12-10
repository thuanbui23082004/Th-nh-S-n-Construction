"""Produce responsive WebP files from independent, full-resolution photographs.

This packaging step never enlarges a source or applies blur/sharpen filters.
"""
import json
from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
photo_dir = root / 'assets' / 'photos'
sources = sorted(photo_dir.glob('*.jpg')) + sorted(photo_dir.glob('*-sharp.png'))
sources.append(root / 'assets' / 'hero-clean-v2.png')
manifest = {}
for source in sources:
    name = 'hero-sharp' if source.name == 'hero-clean-v2.png' else source.stem
    with Image.open(source) as original:
        image = ImageOps.exif_transpose(original).convert('RGB')
        width, height = image.size
        widths = sorted(set([min(width, n) for n in (480, 960, 1440, 2048)] + [width]))
        variants = []
        for target_width in widths:
            target_height = round(height * target_width / width)
            resized = image if target_width == width else image.resize((target_width, target_height), Image.Resampling.LANCZOS)
            output = photo_dir / f'{name}-{target_width}.webp'
            resized.save(output, 'WEBP', quality=92, method=6)
            variants.append({'src': f'assets/photos/{output.name}', 'width': target_width})
        manifest[name] = {'width': width, 'height': height, 'src': variants[-1]['src'], 'variants': variants}
        print(f'{name}: {width}x{height}; {len(variants)} responsive files')
(photo_dir / 'manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
(root / 'photo-manifest.js').write_text('export const photoManifest = ' + json.dumps(manifest, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
