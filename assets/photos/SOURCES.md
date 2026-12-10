# Image sources

## Reconstruction with the built-in ImageGen tool

The following standalone images were reconstructed from the user-supplied reference. They are illustrative reconstructions, not verified photographs of Thành Sơn projects. No screenshot crop is rendered on the page.

- **about-sharp.png**: The photograph in the ABOUT section, the first photo BELOW the hero on the LEFT: blue sky and white clouds, concrete building construction with bare structural pillars and scaffolding, large yellow tower crane, ground excavator. Landscape 3:2.
- **commercial-sharp.png**: The LARGE WIDE photograph inside the first SERVICES panel in the middle of the supplied reference: city skyline with curved silver-blue glass tower on left, faceted modern glass skyscraper next to it, central concrete highrise under construction with dark horizontal floor slabs and green safety mesh, prominent horizontal yellow tower crane spanning the blue-gray sky, white midrise office blocks right, trees foreground. Wide 2:1.
- **residential-sharp.png**: The upper RIGHT photograph in the four PROJECTS cards: contemporary white residential villas or apartment residences, boxy white stucco facades, arched and rectangular large glass windows, black horizontal timber pergolas, terraces and balconies, hedges, clear bright blue sky. Landscape 3:2.
- **industrial-sharp.png**: The lower LEFT photograph in the four PROJECTS cards: large light-gray industrial plant with tall simple boxy volumes and narrow dark vertical strips, a bright blue steel conveyor bridge across the front, green foreground, dramatic blue sky and white clouds. Wide landscape 16:9.
- **office-sharp.png**: The lower RIGHT photograph in the four PROJECTS cards: clean renovated corporate office interior with suspended white acoustic ceiling grid, recessed downlights, big daylight windows along the left, white and pale gray walls, central light wood wall and office seating, wood-look floor. Landscape 3:2.
- **project-commercial-sharp.png**: upper-left project photo; dark blue-gray rectangular glass office towers, colorful red/orange/yellow/green fins in the foreground, cloudy sky. Reconstructed as an independent architectural photograph.

Shared prompt: "Use case: precise-object-edit / high-resolution photographic reconstruction. Input is a website screenshot containing several photographs. Reconstruct ONLY this specified photograph as one standalone high resolution image: [description above] Match the reference's exact architectural geometry, camera angle, skyline and composition as closely as possible. Remove every overlay, caption, button, border, watermark and text. Editorial architectural PHOTOGRAPH, extremely sharp crisp real building edges, natural material detail, photographic lighting, no soft focus or blur, no illustrative/CGI look, no excessive HDR. Render at the highest supported resolution, ideally at least 2048 pixels wide. Preserve subject details rather than adding new design elements. The result is intended as a sharp full-width website image, not a mockup or a screenshot."

The existing hero was also reconstructed with ImageGen in the preceding revision; its source is `../hero-clean-v2.png`. `hero-sharp-*` files are responsive encodings of that source, not an enlargement.

## Process journey illustrations

Two new standalone ImageGen illustrations support the construction journey. They do not depict verified Thành Sơn staff, clients, or projects.

- **process-survey-sharp.png**: Vietnamese engineers wearing white hard hats and navy/gray shirts survey a concrete building site. One measures a concrete column with a laser device; the other records measurements on a clipboard with survey drawings. Documentary site activity, no posing.
- **process-handover-sharp.png**: A Vietnamese engineer in a white hard hat and navy shirt hands keys and a document folder to an owner in a gray shirt outside a fully completed modern white building with a landscaped paved walkway. No unfinished structure or construction debris.

Shared prompt: architectural editorial documentary photography, soft overcast daylight, neutral white/gray/navy palette, crisp material details, landscape 3:2, high resolution, composition suitable for landscape and portrait crops, no logo, text, UI, CGI, or excessive HDR. Generated sources are 1536 pixels wide; responsive WebP variants retain native resolution without upscaling.

## Stock photography

See `stock-sources.json` for original Pexels photo pages, IDs, authors, and download sizes. Stock portraits are illustrative and do not identify actual Thành Sơn clients. These image files are stored locally; the live page does not hotlink Pexels.

## Delivery

`manifest.json` records actual source dimensions and every delivered WebP width. `scripts/prepare-photos.py` creates quality-92 WebP variants without enlarging any source, adding filters, or changing its composition. Native source files are retained here for future re-encoding.
