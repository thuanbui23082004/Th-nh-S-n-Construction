import test from 'node:test';
import assert from 'node:assert/strict';
import {testimonialDuration,testimonialIndex,testimonialSwipe,architecturalEase,createCinemaPlayback} from '../testimonials-cinema.js';
import {loadCinemaGsap} from '../reviews-experience.js';

function fixture() {
  let running;
  const playback=createCinemaPlayback(value=>running=value);
  const timeline=()=>({playing:false,kills:0,play(){this.playing=true;},pause(){this.playing=false;},kill(){this.kills++;this.playing=false;}});
  return {playback,timeline,isRunning:()=>running};
}
test('reading time follows content length within 8–10 seconds',()=>{
  assert.equal(testimonialDuration('Một công trình, một niềm tin.'),8000);
  assert.ok(testimonialDuration('từ '.repeat(30))>testimonialDuration('từ '.repeat(10)));
  assert.equal(testimonialDuration('từ '.repeat(200)),10000);
});
test('forward and backward navigation loop through all quotes without a cloned reset',()=>{
  assert.deepEqual(Array.from({length:7},(_,i)=>testimonialIndex(i,3)),[0,1,2,0,1,2,0]);
  assert.equal(testimonialIndex(-1,3),2);
});
test('only intentional horizontal swipes navigate; vertical scrolling stays native',()=>{
  assert.equal(testimonialSwipe(-80,10),1);assert.equal(testimonialSwipe(80,10),-1);
  assert.equal(testimonialSwipe(20,4),0);assert.equal(testimonialSwipe(-45,80),0);
});
test('autoplay waits for the viewport, freezes immediately on touch and retains other blockers',()=>{
  const {playback,timeline}=fixture(),cycle=timeline();playback.attach(cycle);
  assert.equal(cycle.playing,false);
  playback.setPaused('offscreen',false);assert.equal(cycle.playing,true);
  playback.setPaused('gesture',true);assert.equal(cycle.playing,false);
  playback.setPaused('hidden-tab',true);playback.setPaused('gesture',false);assert.equal(cycle.playing,false);
  playback.setPaused('hidden-tab',false);assert.equal(cycle.playing,true);
});
test('manual selection reveals while paused, then waits at the reading label until Play',()=>{
  const {playback,timeline}=fixture();playback.setPaused('offscreen',false);playback.setPaused('user',true);
  const cycle=timeline();playback.attach(cycle,{manualTransition:true});assert.equal(cycle.playing,true);
  playback.reachedReading();assert.equal(cycle.playing,false);
  playback.setPaused('offscreen',true);playback.setPaused('offscreen',false);assert.equal(cycle.playing,false);
  playback.setPaused('user',false);assert.equal(cycle.playing,true);
});
test('rapid choices kill the previous timeline; reduced motion and cleanup block further playback',()=>{
  const {playback,timeline,isRunning}=fixture();playback.setPaused('offscreen',false);
  const first=timeline(),second=timeline();playback.attach(first);playback.attach(second);
  assert.equal(first.kills,1);assert.equal(first.playing,false);assert.equal(second.playing,true);
  playback.setPaused('reduced-motion',true);assert.equal(second.playing,false);
  playback.setPaused('user',false);assert.equal(second.playing,false);
  playback.destroy();assert.equal(second.kills,1);playback.setPaused('reduced-motion',false);assert.equal(isRunning(),false);
});
test('architectural easing is monotonic, with exact endpoints',()=>{
  assert.equal(architecturalEase(0),0);assert.equal(architecturalEase(1),1);
  const samples=Array.from({length:101},(_,i)=>architecturalEase(i/100));
  assert.ok(samples.every((value,i)=>!i||value>=samples[i-1]));
});
test('the local UMD core loads once as a classic script, including concurrent requests',async()=>{
  const scripts=[],runtime={};
  const root={createElement:()=>({remove(){}}),head:{append(script){scripts.push(script);}}};
  const first=loadCinemaGsap(root,runtime),second=loadCinemaGsap(root,runtime);
  assert.equal(scripts.length,1);assert.equal(first,second);
  assert.match(scripts[0].src,/assets\/vendor\/gsap-3\.15\.1\.min\.js$/);
  assert.notEqual(scripts[0].type,'module');
  runtime.gsap={timeline(){}};scripts[0].onload();
  assert.equal(await first,runtime.gsap);assert.equal(await loadCinemaGsap(root,runtime),runtime.gsap);
});
