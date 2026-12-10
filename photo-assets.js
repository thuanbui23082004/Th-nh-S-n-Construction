export const photoAssets = {
  '32 792 445 268': 'about-sharp',
  '69 1521 916 431': 'commercial-sharp',
  '446 3136 550 220': 'residential-sharp',
  '446 3136 550 217': 'residential-sharp',
  '610 3446 385 210': 'office-sharp',
  '610 3447 385 215': 'office-sharp',
  '33 3136 389 217': 'project-commercial-sharp',
  '33 3447 553 215': 'industrial-sharp',
  '50 4222 161 242': 'process-survey-sharp',
  '247 4222 344 242': 'planning',
  '627 4222 160 242': 'hero-sharp',
  '820 4222 160 242': 'process-handover-sharp',
  '32 469 36 36': 'portrait-1',
  '54 469 36 36': 'portrait-2',
  '76 469 36 36': 'portrait-3',
  '50 4794 53 53': 'portrait-1',
  '352 4794 53 53': 'portrait-2',
  '653 4794 53 53': 'portrait-3',
  '956 4794 53 53': 'portrait-1',
  '337 4776 279 320': 'client-story',
  '0 5192 1033 300': 'aerial'
};

export function photoMarkup(name, manifest, {priority = false, sizes = '100vw'} = {}) {
  const photo = manifest[name];
  if (!photo) throw new Error(`Missing photograph: ${name}`);
  const srcset = photo.variants.map(v => `${v.src} ${v.width}w`).join(', ');
  return `<img class="asset-image" src="${photo.src}" srcset="${srcset}" sizes="${sizes}" width="${photo.width}" height="${photo.height}" alt="" decoding="async" ${priority ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'}>`;
}
