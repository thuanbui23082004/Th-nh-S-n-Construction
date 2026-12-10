import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceSelection,serviceKeyboardIndex,createLatestRequest} from '../services-showcase.js';

test('mobile selection opens at most one service, and can close the current one',()=>{
  let selected=0;
  for (const requested of [1,3,2,0,3]) {
    selected=serviceSelection(selected,requested,4,false);
    assert.equal([0,1,2,3].filter(index=>index===selected).length,1);
  }
  assert.equal(serviceSelection(selected,selected,4,false),-1);
  assert.equal(serviceSelection(-1,2,4,false),2);
  assert.equal(serviceSelection(2,2,4,false,false),2);
  assert.equal(serviceSelection(2,99,4,false),2);
});

test('desktop keeps an active service and arrows, Home and End navigate all four items',()=>{
  assert.equal(serviceSelection(1,1,4,true),1);
  assert.equal(serviceKeyboardIndex(3,'ArrowDown',4),0);
  assert.equal(serviceKeyboardIndex(0,'ArrowUp',4),3);
  assert.equal(serviceKeyboardIndex(2,'Home',4),0);
  assert.equal(serviceKeyboardIndex(1,'End',4),3);
  assert.equal(serviceKeyboardIndex(1,'Tab',4),null);
});

test('rapid selections cannot let an older decoded image overwrite a newer choice',async()=>{
  const requests=createLatestRequest();let firstReady,secondReady;const displayed=[];
  const first=requests.run(()=>new Promise(resolve=>firstReady=resolve),()=>displayed.push(0));
  const second=requests.run(()=>new Promise(resolve=>secondReady=resolve),()=>displayed.push(3));
  secondReady();assert.equal(await second,true);
  firstReady();assert.equal(await first,false);
  assert.deepEqual(displayed,[3]);
});

test('changing responsive mode invalidates a pending desktop image',async()=>{
  const requests=createLatestRequest();let ready,displayed=false;
  const pending=requests.run(()=>new Promise(resolve=>ready=resolve),()=>displayed=true);
  requests.invalidate();ready();assert.equal(await pending,false);assert.equal(displayed,false);
});
