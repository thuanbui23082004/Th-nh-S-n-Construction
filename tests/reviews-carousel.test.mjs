import test from 'node:test';
import assert from 'node:assert/strict';
import {createAutoplay,nextReview} from '../reviews-carousel.js';

function setup() {
  const timers = new Map();
  let sequence = 0, advances = 0, running;
  const controller = createAutoplay({
    advance: () => advances++,
    setTimer: (fn, delay) => {assert.equal(delay, 5000); timers.set(++sequence, fn); return sequence;},
    clearTimer: id => timers.delete(id),
    onState: value => running = value
  });
  const tick = () => {const [id,fn] = timers.entries().next().value ?? []; if (fn) {timers.delete(id);fn();}};
  controller.restart();
  return {controller, timers, tick, stats: () => ({advances,running})};
}

test('advances automatically and maintains exactly one timer', () => {
  const env = setup(); env.tick(); env.tick();
  assert.equal(env.stats().advances, 2);
  assert.equal(env.timers.size, 1);
  env.controller.restart(); env.controller.restart();
  assert.equal(env.timers.size, 1);
});

test('does not restart until all temporary pause reasons clear', () => {
  const env = setup();
  env.controller.setPaused('offscreen', true);
  env.controller.setPaused('hover', true);
  env.controller.setPaused('offscreen', false);
  env.tick();
  assert.equal(env.stats().advances, 0);
  assert.equal(env.timers.size, 0);
  env.controller.setPaused('hover', false); env.tick();
  assert.equal(env.stats().advances, 1);
});

test('manual pause survives leaving and returning to the section', () => {
  const env = setup();
  env.controller.setPaused('user', true);
  env.controller.setPaused('offscreen', true);
  env.controller.setPaused('offscreen', false);
  assert.equal(env.stats().running, false);
  env.controller.setPaused('user', false); env.tick();
  assert.equal(env.stats().advances, 1);
});

test('reduced motion blocks autoplay even after pressing play', () => {
  const env = setup();
  env.controller.setPaused('reduced-motion', true);
  env.controller.setPaused('user', false);
  env.tick();
  assert.equal(env.stats().advances, 0);
  env.controller.setPaused('reduced-motion', false); env.tick();
  assert.equal(env.stats().advances, 1);
});

test('cleanup prevents future automatic movement', () => {
  const env = setup(); env.controller.destroy(); env.tick();
  env.controller.restart();
  assert.equal(env.stats().advances, 0);
  assert.equal(env.timers.size, 0);
  assert.equal(env.stats().running, false);
});

test('automatically travels forward then backward without sticking at either end', () => {
  let index = 0, direction = 1;
  const sequence = [index];
  for (let i = 0; i < 12; i++) {
    ({index,direction} = nextReview(index,direction,4));
    sequence.push(index);
  }
  assert.deepEqual(sequence,[0,1,2,3,2,1,0,1,2,3,2,1,0]);
  assert.deepEqual(nextReview(0,1,1),{index:0,direction:1});
});
