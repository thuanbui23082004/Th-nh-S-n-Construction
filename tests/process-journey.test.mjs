import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {journeyScrollState,journeyKeyIndex} from '../process-journey.js';

test('mobile timeline clamps to the actual beginning and end of the section',()=>{
  assert.deepEqual(journeyScrollState(1000,1200,[1026,1326,1626,1926],800),{progress:0,active:0});
  assert.deepEqual(journeyScrollState(-1400,1200,[-1374,-1074,-774,-474],800),{progress:1,active:3});
});
test('scrolling down and back up updates both progress and the dominant stage',()=>{
  const first=journeyScrollState(100,1200,[126,426,726,1026],800);
  const later=journeyScrollState(-250,1200,[-224,76,376,676],800);
  const returning=journeyScrollState(100,1200,[126,426,726,1026],800);
  assert.equal(first.active,1);assert.equal(later.active,2);
  assert.ok(later.progress>first.progress);assert.deepEqual(returning,first);
});
test('keyboard navigation reaches all four stages and preserves Tab',()=>{
  assert.equal(journeyKeyIndex(0,'ArrowLeft',4),3);
  assert.equal(journeyKeyIndex(3,'ArrowRight',4),0);
  assert.equal(journeyKeyIndex(1,'Home',4),0);
  assert.equal(journeyKeyIndex(1,'End',4),3);
  assert.equal(journeyKeyIndex(1,'Tab',4),null);
});
test('stage 01 is the default, with no old 2x2 step grid or circular stage icons',async()=>{
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  const process=html.split('id="quy-trinh"')[1].split('</section>')[0];
  assert.equal((process.match(/class="journey-step/g)||[]).length,4);
  assert.equal((process.match(/class="journey-step is-active"/g)||[]).length,1);
  assert.match(process,/aria-pressed="true"[^>]*><span class="journey-number"[^>]*>01/);
  assert.doesNotMatch(process,/class="icon"|class="process-grid"/);
  assert.match(process,/Từ nền móng/);
});
