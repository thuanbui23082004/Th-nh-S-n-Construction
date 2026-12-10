import {mkdir,copyFile,cp} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
for(const name of ['index.html','styles.css','reference-match.css','brand-system.css','about-section.css','services-showcase.css','process-journey.css','testimonials-cinema.css','app.js','scroll-motion.js','about-motion.js','services-showcase.js','process-journey.js','photo-assets.js','photo-manifest.js','reviews-carousel.js','reviews-experience.js','testimonials-cinema.js']) await copyFile(name,`dist/${name}`);
await cp('assets','dist/assets',{recursive:true});
console.log('Built static site in dist/');
