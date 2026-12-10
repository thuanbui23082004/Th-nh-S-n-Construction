import test from 'node:test';
import assert from 'node:assert/strict';
import {animateAboutCount,initAboutMotion} from '../about-motion.js';

function clock() {
  const queue = new Map(); let id=0;
  return {requestAnimationFrame: fn => {queue.set(++id,fn); return id;},cancelAnimationFrame: key => queue.delete(key),
    tick(time) {const callbacks=[...queue.values()]; queue.clear(); callbacks.forEach(fn=>fn(time));},size:()=>queue.size};
}

test('count-up reaches the unchanged source value and cancellation restores it', () => {
  const runtime=clock(), number={dataset:{aboutCount:'120'},textContent:'120'};
  const cancel=animateAboutCount(number,runtime);
  runtime.tick(0); assert.equal(number.textContent,'0');
  runtime.tick(625); assert.equal(number.textContent,'105');
  runtime.tick(1250); assert.equal(number.textContent,'120');
  assert.equal(runtime.size(),0);
  const cancelAgain=animateAboutCount(number,runtime);
  runtime.tick(2000); cancelAgain(); runtime.tick(3000);
  assert.equal(number.textContent,'120');
  assert.equal(runtime.size(),0); cancel();
});

test('mask animates the inner text, and reduced motion cancels it without hiding content', () => {
  const observers=[]; let change, plays=0, cancels=0;
  const inner={animate: (frames,options) => {assert.equal(frames[0].transform,'translateY(110%)');assert.equal(options.delay,100);plays++;return {cancel:()=>cancels++};}};
  const target={dataset:{aboutMotion:'mask',delay:'100'},matches:()=>false,querySelector:()=>inner};
  const number={dataset:{aboutCount:'95'},textContent:'95'};
  const preference={matches:false,addEventListener:(_,fn)=>change=fn,removeEventListener:()=>{}};
  const runtime={...clock(),innerHeight:800,matchMedia:()=>preference,IntersectionObserver:class {
    constructor(callback){this.callback=callback;observers.push(this);}observe(){}disconnect(){}
  }};
  const section={querySelectorAll:s=>s==='[data-about-motion]'?[target]:[number]};
  const cleanup=initAboutMotion({querySelector:()=>section},runtime);
  const enter={target,isIntersecting:true,boundingClientRect:{top:200,bottom:300}};
  observers[0].callback([enter,enter]); assert.equal(plays,1);
  observers[0].callback([{target,isIntersecting:false,boundingClientRect:{top:-200,bottom:-100}}]);
  observers[0].callback([enter]); assert.equal(plays,2);
  preference.matches=true;change();
  assert.equal(cancels,2);assert.equal(number.textContent,'95');
  cleanup();
});
