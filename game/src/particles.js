// Feedback particles and floating text: wood chips fly when the axe lands,
// sparks rise from the fire, rain rings the pond, and every gather pops a
// readable "+3 Wood" so a hit or a pickup reads instantly, even shrunk.

import { makeRng } from './seeded-rng.js';

export function createParticles() {
  return { bits: [], floaters: [], rng: makeRng(4242) };
}

export function spawnWoodChips(fx, x, y, facing) {
  for (let i = 0; i < 9; i++) {
    fx.bits.push({
      kind: 'chip',
      x, y,
      vx: facing * (40 + fx.rng() * 130),
      vy: -60 - fx.rng() * 120,
      life: 0.45 + fx.rng() * 0.3,
      age: 0,
      size: 2 + fx.rng() * 3.4,
      spin: fx.rng() * 6.28,
    });
  }
}

export function spawnStoneChips(fx, x, y, facing) {
  for (let i = 0; i < 7; i++) {
    fx.bits.push({
      kind: 'stonechip',
      x, y,
      vx: facing * (30 + fx.rng() * 100),
      vy: -50 - fx.rng() * 90,
      life: 0.4 + fx.rng() * 0.25,
      age: 0,
      size: 2 + fx.rng() * 2.6,
      spin: fx.rng() * 6.28,
    });
  }
}

export function spawnBerrySparkle(fx, x, y) {
  for (let i = 0; i < 8; i++) {
    fx.bits.push({
      kind: 'berry',
      x: x + (fx.rng() - 0.5) * 36,
      y: y + (fx.rng() - 0.5) * 20,
      vx: (fx.rng() - 0.5) * 40,
      vy: -34 - fx.rng() * 40,
      life: 0.55,
      age: 0,
      size: 2.4 + fx.rng() * 2,
      spin: 0,
    });
  }
}

export function spawnFireSparks(fx, x, y, count) {
  for (let i = 0; i < count; i++) {
    fx.bits.push({
      kind: 'spark',
      x: x + (fx.rng() - 0.5) * 22,
      y: y - 6,
      vx: (fx.rng() - 0.5) * 26,
      vy: -46 - fx.rng() * 54,
      life: 0.7 + fx.rng() * 0.7,
      age: fx.rng() * 0.4,
      size: 1.6 + fx.rng() * 2.2,
      spin: 0,
    });
  }
}

export function spawnBuildPuff(fx, x, y) {
  for (let i = 0; i < 12; i++) {
    fx.bits.push({
      kind: 'puff',
      x: x + (fx.rng() - 0.5) * 54,
      y: y + (fx.rng() - 0.5) * 18,
      vx: (fx.rng() - 0.5) * 46,
      vy: -22 - fx.rng() * 30,
      life: 0.6 + fx.rng() * 0.3,
      age: 0,
      size: 4 + fx.rng() * 5,
      spin: 0,
    });
  }
}

export function spawnSplash(fx, x, y) {
  fx.bits.push({ kind: 'splash', x, y, vx: 0, vy: 0, life: 0.5, age: 0, size: 3, spin: 0 });
}

export function spawnHitFlash(fx, x, y) {
  fx.bits.push({ kind: 'hit', x, y, vx: 0, vy: 0, life: 0.22, age: 0, size: 26, spin: 0 });
}

export function addFloater(fx, x, y, text, tone) {
  fx.floaters.push({ x, y, text, tone: tone || 'gain', age: 0, life: 1.5 });
  if (fx.floaters.length > 7) fx.floaters.shift();
}

export function updateParticles(fx, dt) {
  for (const bit of fx.bits) {
    bit.age += dt;
    bit.x += bit.vx * dt;
    bit.y += bit.vy * dt;
    if (bit.kind === 'chip' || bit.kind === 'stonechip') bit.vy += 420 * dt;
    if (bit.kind === 'spark') bit.vx += Math.sin((bit.age + bit.spin) * 7) * 14 * dt;
  }
  fx.bits = fx.bits.filter((bit) => bit.age < bit.life);
  for (const floater of fx.floaters) {
    floater.age += dt;
    floater.y -= 30 * dt;
  }
  fx.floaters = fx.floaters.filter((floater) => floater.age < floater.life);
}

export function ageParticlesTo(fx, seconds) {
  updateParticles(fx, seconds);
}
