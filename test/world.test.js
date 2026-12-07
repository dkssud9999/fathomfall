import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/world.js';
import { circuit, suggestSocket, normalizeSeed, dailySeed } from '../public/src/catalog.js';

function start(weapon = 'spindle', seed = 'MOSS23') {
  const world = new World();
  world.start(seed, weapon);
  return world;
}

test('a seed repeats the chamber and draft without sharing combat randomness', () => {
  const a = start();
  const b = start('aftercoil');
  assert.deepEqual(a.veins, b.veins);
  assert.deepEqual(a.spawnQueue, b.spawnQueue);
  for (let i = 0; i < 100; i++) a.random();
  a.wave = b.wave = 1;
  a.prepareWave();
  b.prepareWave();
  assert.deepEqual(a.spawnQueue, b.spawnQueue);
  a.offerRelics();
  b.offerRelics();
  assert.deepEqual(a.offers, b.offers);
  assert.notDeepEqual(start('spindle', 'ROOT45').veins, a.veins);
  assert.equal(dailySeed(new Date('2026-12-07T23:59:59Z')), 'D261207');
  assert.equal(normalizeSeed('  moss23\n'), 'MOSS23');
  assert.equal(normalizeSeed('<bad>'), '');
});

test('the circuit uses shared edges and specific pairs activate their fusion', () => {
  const slots = [{ id: 'fork', rank: 1 }, null, { id: 'tempo', rank: 1 }, null, null, null];
  assert.equal(suggestSocket(slots, 'prism'), 1);
  slots[1] = { id: 'prism', rank: 2 };
  assert.equal(circuit(slots).counts.arc, 2);
  assert.equal(circuit(slots).ranks.prism, 2);
  assert(circuit(slots).active.has('Storm Choir'));
  [slots[1], slots[4]] = [slots[4], slots[1]];
  assert.equal(circuit(slots).counts.arc, 0);
  assert(!circuit(slots).active.has('Storm Choir'));
});

test('moving Barkplate preserves current hull and a rank upgrade heals only the added hull', () => {
  const w = start();
  w.relics[0] = { id: 'hull', rank: 1 };
  w.refreshBuild(true);
  assert.equal(w.player.hp, 120);
  w.player.hp = 60;
  w.moveRelic(0, 3);
  assert.equal(w.player.hp, 60);
  w.offers = ['hull'];
  w.mode = 'draft';
  w.returnFromDraft = 'play';
  assert(w.chooseRelic('hull'));
  assert.equal(w.player.hp, 80);
  assert.equal(w.player.maxHp, 140);
});

test('a full circuit requires an explicit replacement and does not discard a relic on draft cancel', () => {
  const w = start();
  w.relics = ['hull', 'fork', 'prism', 'tempo', 'cinder', 'wisp'].map(id => ({ id, rank: 1 }));
  w.refreshBuild(true);
  w.mode = 'draft';
  w.returnFromDraft = 'camp';
  w.offers = ['flash'];
  assert.equal(w.chooseRelic('flash'), false);
  assert.equal(w.relics[0].id, 'hull');
  assert(w.chooseRelic('flash', 0));
  assert.equal(w.relics[0].id, 'flash');
  assert.equal(w.player.maxHp, 100);
  assert.equal(w.player.hp, 100);
  assert.equal(w.mode, 'camp');
});

test('a dash crosses hostile shots and its cooldown prevents immediate reuse', () => {
  const w = start();
  w.player.shield = 0;
  w.hostileShot(w.player.x + 9, w.player.y, Math.PI, 50);
  w.setInput({ x: 1, dash: true });
  w.step(1 / 90);
  assert.equal(w.player.hp, 100);
  assert.equal(w.hostile.length, 0);
  const dash = w.player.dash;
  const before = w.player.x;
  w.step(1 / 90);
  assert(w.player.x > before);
  assert(w.player.dash < dash);
});

test('shooting and collecting a vein yields ore and opens one forge purchase per item', () => {
  const w = start('aftercoil');
  w.veins = [{ x: w.player.x + 50, y: w.player.y - 2, hp: 27, radius: 17, dead: false }];
  w.setInput({ aim: w.veins[0], fire: true });
  for (let i = 0; i < 12; i++) w.step(1 / 90);
  assert.equal(w.mined, 1);
  assert.equal(w.pickups.filter(item => item.kind === 'ore').length, 3);
  w.stage = 'clear';
  w.openCamp();
  assert.equal(w.ore, 3);
  w.player.hp = 40;
  w.forge('repair');
  assert.equal(w.ore, 0);
  assert.equal(w.player.hp, 76);
  w.ore = 10;
  w.forge('repair');
  assert.equal(w.ore, 10);
  w.forge('redraw');
  assert.equal(w.mode, 'draft');
  assert.equal(w.returnFromDraft, 'camp');
  assert.equal(w.ore, 5);
});

test('the last guardian gives a clear state and completes the run exactly once', () => {
  const w = start();
  w.depth = 5;
  w.enterRoom('vein');
  w.spawnQueue.length = 0;
  w.spawn('boss', 500, 160, 0);
  w.damage(w.enemies[0], w.enemies[0].hp);
  for (let i = 0; i < 600 && w.mode !== 'result'; i++) {
    if (w.mode === 'draft') w.chooseRelic(w.offers[0]);
    w.step(1 / 90);
  }
  assert.equal(w.mode, 'result');
  assert(w.won);
  assert.equal(w.depth, 5);
  const score = w.score;
  w.finish(true);
  assert.equal(w.score, score);
});

test('a lethal hit ends the run before nearby salvage can repair the hull', () => {
  const w = start();
  w.player.hp = 1;
  w.player.shield = 0;
  w.drop(w.player.x, w.player.y, 'hull', 12);
  w.pickups[0].age = 1;
  w.hostileShot(w.player.x, w.player.y, 0, 1);
  w.step(1 / 90);
  assert.equal(w.mode, 'result');
  assert.equal(w.won, false);
  assert.equal(w.player.hp, 0);
});

test('rock cover stops dashes and blocks shots from both sides', () => {
  const w = start();
  w.layout.cover = [{ x: 548, y: 235, w: 70, h: 102 }];
  w.veins = [];
  w.player.x = 500;
  w.player.y = 285;
  w.player.shield = 0;
  w.hostileShot(650, 285, Math.PI, 580);
  w.setInput({ x: 1, dash: true });
  for (let i = 0; i < 24; i++) w.step(1 / 90);
  assert(w.player.x < 536 && w.player.x > 532);
  assert.equal(w.player.hp, 100);
  assert.equal(w.hostile.length, 0);

  w.spawn('skitter', 665, 285, 0);
  w.setInput({ aim: w.enemies.at(-1), fire: true });
  for (let i = 0; i < 8; i++) w.step(1 / 90);
  assert.equal(w.shots.length, 0);
  assert.equal(w.enemies.at(-1).hp, w.enemies.at(-1).maxHp);
});

test('enemies advance around a rock corner instead of parking on the nearest waypoint', () => {
  const w = start();
  w.spawnQueue = [];
  w.layout.cover = [{ x: 220, y: 169, w: 148, h: 59 }];
  w.player.shield = 0;
  w.spawn('skitter', 193, 141, 0);
  for (let i = 0; i < 450 && w.player.hp === 100; i++) w.step(1 / 90);
  assert(w.player.hp < 100);
});

test('walking into a supply cache grants its ore once', () => {
  const w = start();
  const cache = w.layout.cache;
  Object.assign(w.player, { x: cache.x, y: cache.y });
  for (let i = 0; i < 20; i++) w.step(1 / 90);
  assert(cache.open);
  assert.equal(w.ore, cache.amount);
});
