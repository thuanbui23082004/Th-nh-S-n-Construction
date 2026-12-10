import test from 'node:test';
import assert from 'node:assert/strict';
import {initScrollMotion} from '../scroll-motion.js';

function setup(reduced = false) {
  const classes = new Set();
  let callback, change, plays = 0, cancels = 0, disconnects = 0;
  const target = {
    classList: {add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name)},
    matches: () => false,
    animate: () => {plays++; return {cancel: () => cancels++};}
  };
  const preference = {matches: reduced, addEventListener: (_, fn) => change = fn, removeEventListener: () => {change = null;}};
  const runtime = {
    innerWidth: 390, innerHeight: 844, matchMedia: () => preference,
    IntersectionObserver: class {
      constructor(fn) {callback = fn;}
      observe() {}
      disconnect() {disconnects++;}
    }
  };
  const cleanup = initScrollMotion({querySelectorAll: () => [target]}, runtime);
  const enter = () => callback([{target, isIntersecting: true, boundingClientRect: {top: 500, bottom: 700}}]);
  const leave = () => callback([{target, isIntersecting: false, boundingClientRect: {top: -210, bottom: -10}}]);
  return {enter, leave, preference, cleanup, change: () => change(), stats: () => ({plays,cancels,disconnects}), classes};
}

test('replays on a second entrance, without repeating while still visible', () => {
  const env = setup();
  env.enter(); env.enter();
  assert.equal(env.stats().plays, 1);
  env.leave(); env.enter();
  assert.equal(env.stats().plays, 2);
  assert.equal(env.stats().cancels, 1);
});

test('reduced motion keeps content visible and stops active animations immediately', () => {
  const env = setup();
  env.enter();
  env.preference.matches = true;
  env.change();
  assert.equal(env.stats().cancels, 1);
  assert.ok(env.classes.has('visible'));
  env.preference.matches = false;
  env.change(); env.enter();
  assert.equal(env.stats().plays, 2);
  env.cleanup();
  assert.equal(env.stats().cancels, 2);
});

test('initial reduced motion does not create entrance animations', () => {
  const env = setup(true);
  assert.equal(env.stats().plays, 0);
  assert.ok(env.classes.has('visible'));
  env.cleanup();
});
