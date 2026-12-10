import {mkdir,writeFile} from 'node:fs/promises';

const photos = [
  {name:'survey', id:4160237, width:1600, author:'Suriyo Munkaew', page:'https://www.pexels.com/photo/man-wearing-a-mask-holding-a-blueprint-4160237/'},
  {name:'planning', id:6615190, width:1800, author:'Tima Miroshnichenko', page:'https://www.pexels.com/photo/a-person-drawing-a-blue-print-6615190/'},
  {name:'handover', id:15794759, width:1600, author:'Pexels contributor', page:'https://www.pexels.com/photo/builders-working-at-construction-site-15794759/'},
  {name:'aerial', id:1383866, width:2560, author:'Pexels contributor', page:'https://www.pexels.com/photo/aerial-view-photography-of-crane-towers-1383866/'},
  {name:'portrait-1', id:30004315, width:320, author:'Daniel & Hannah Snipes', page:'https://www.pexels.com/photo/professional-headshot-of-smiling-businessman-30004315/'},
  {name:'portrait-2', id:16970453, width:320, author:'Itay Verchik', page:'https://www.pexels.com/photo/smiling-man-in-gray-suit-16970453/'},
  {name:'portrait-3', id:33100454, width:320, author:'Tran Nhu Tuan', page:'https://www.pexels.com/photo/professional-portrait-of-smiling-businessman-33100454/'},
  {name:'client-story', id:7447675, width:1400, author:'Styves Exantus', page:'https://www.pexels.com/photo/a-man-in-business-suit-smiling-7447675/'}
];
await mkdir('assets/photos',{recursive:true});
for (const photo of photos) {
  const url = `https://images.pexels.com/photos/${photo.id}/pexels-photo-${photo.id}.jpeg?auto=compress&cs=tinysrgb&w=${photo.width}&q=90`;
  const response = await fetch(url);
  if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) throw new Error(`${photo.name}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  await writeFile(`assets/photos/${photo.name}.jpg`,bytes);
  console.log(`${photo.name}: ${bytes.length} bytes`);
}
await writeFile('assets/photos/stock-sources.json',JSON.stringify(photos,null,2));
