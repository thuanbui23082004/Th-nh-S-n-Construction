import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {photoAssets,photoMarkup} from '../photo-assets.js';
import {photoManifest} from '../photo-manifest.js';

test('every photo in the page resolves to a standalone source', async () => {
  const html = await readFile(new URL('../index.html', import.meta.url),'utf8');
  for (const [,key] of html.matchAll(/data-photo="([^"]+)"/g)) {
    assert.ok(photoAssets[key], `Unmapped photo: ${key}`);
    assert.ok(photoManifest[photoAssets[key]], `Missing source for ${key}`);
  }
});

test('all responsive image files exist and do not upscale their source', async () => {
  for (const [name,photo] of Object.entries(photoManifest)) {
    assert.ok(photo.width > 0 && photo.height > 0, name);
    for (const variant of photo.variants) {
      assert.ok(variant.width <= photo.width, `Upscaled variant: ${name}`);
      await access(new URL(`../${variant.src}`,import.meta.url));
    }
    const markup = photoMarkup(name,photoManifest);
    assert.match(markup,/srcset=/);
    assert.match(markup,/loading="lazy"/);
    assert.doesNotMatch(markup,/reference\.webp|<svg/);
  }
});

test('hero source is prioritized without lazy loading', () => {
  const markup = photoMarkup('hero-sharp',photoManifest,{priority:true});
  assert.match(markup,/fetchpriority="high"/);
  assert.doesNotMatch(markup,/loading="lazy"/);
});
