// The survivor: one hooded gatherer with an axe, a pack and two vitals.
// Health falls to wolf bites and starvation; hunger falls with time and
// sprinting. Berries and stew restore hunger, and resting inside the
// campfire light slowly restores health, so food and fire trade against time.

import {
  CAMP_X, CAMP_Y, SURVIVOR_SPEED, SURVIVOR_SPRINT, SURVIVOR_RADIUS,
  HUNGER_PER_SECOND, SPRINT_HUNGER_MULT, STARVE_HEALTH_PER_SECOND,
  FIRE_HEAL_PER_SECOND, BERRY_HUNGER, STEW_HUNGER, STEW_HEALTH,
  WORLD_W, WORLD_H,
} from './tuning.js';
import { insidePond } from './terrain.js';

export function createSurvivor() {
  return {
    x: CAMP_X - 60, y: CAMP_Y + 30,
    vx: 0, vy: 0,
    facing: 1,
    facingY: 0,
    walkPhase: 0,
    moving: false,
    sprinting: false,
    health: 100,
    hunger: 86,
    swingT: -1,
    swingCooldown: 0,
    hurtT: 0,
    axeTier: 1,
    torchBurn: 0,
    alive: true,
  };
}

export function createPack() {
  return { wood: 0, stone: 0, berries: 1, torches: 0, stews: 0 };
}

export function moveSurvivor(survivor, input, dt, blockers, speedMult) {
  let mx = 0;
  let my = 0;
  if (input.left) mx -= 1;
  if (input.right) mx += 1;
  if (input.up) my -= 1;
  if (input.down) my += 1;
  const len = Math.hypot(mx, my);
  survivor.moving = len > 0;
  survivor.sprinting = survivor.moving && input.sprint;
  if (len > 0) {
    mx /= len;
    my /= len;
    survivor.facing = mx < -0.2 ? -1 : mx > 0.2 ? 1 : survivor.facing;
    survivor.facingY = my;
    const speed = (survivor.sprinting ? SURVIVOR_SPRINT : SURVIVOR_SPEED) * speedMult;
    survivor.vx = mx * speed;
    survivor.vy = my * speed;
    survivor.walkPhase += dt * (survivor.sprinting ? 13 : 9);
  } else {
    survivor.vx = 0;
    survivor.vy = 0;
  }
  const nextX = survivor.x + survivor.vx * dt;
  const nextY = survivor.y + survivor.vy * dt;
  if (!hitsBlocker(nextX, survivor.y, blockers)) survivor.x = nextX;
  if (!hitsBlocker(survivor.x, nextY, blockers)) survivor.y = nextY;
  survivor.x = Math.max(40, Math.min(WORLD_W - 40, survivor.x));
  survivor.y = Math.max(50, Math.min(WORLD_H - 30, survivor.y));
}

function hitsBlocker(x, y, blockers) {
  if (insidePond(x, y, -6)) return true;
  for (const b of blockers) {
    if (Math.hypot(x - b.x, y - b.y) < b.r + SURVIVOR_RADIUS - 6) return true;
  }
  return false;
}

export function updateVitals(survivor, dt, nearFire) {
  const drain = HUNGER_PER_SECOND * (survivor.sprinting ? SPRINT_HUNGER_MULT : 1);
  survivor.hunger = Math.max(0, survivor.hunger - drain * dt);
  if (survivor.hunger <= 0) {
    survivor.health = Math.max(0, survivor.health - STARVE_HEALTH_PER_SECOND * dt);
  } else if (nearFire && survivor.hunger > 25) {
    survivor.health = Math.min(100, survivor.health + FIRE_HEAL_PER_SECOND * dt);
  }
  if (survivor.hurtT > 0) survivor.hurtT = Math.max(0, survivor.hurtT - dt);
  if (survivor.swingCooldown > 0) survivor.swingCooldown -= dt;
  if (survivor.swingT >= 0) {
    survivor.swingT += dt;
    if (survivor.swingT > 0.38) survivor.swingT = -1;
  }
  if (survivor.torchBurn > 0) survivor.torchBurn = Math.max(0, survivor.torchBurn - dt);
  if (survivor.health <= 0) survivor.alive = false;
}

export function eatFromPack(survivor, pack) {
  if (pack.stews > 0) {
    pack.stews -= 1;
    survivor.hunger = Math.min(100, survivor.hunger + STEW_HUNGER);
    survivor.health = Math.min(100, survivor.health + STEW_HEALTH);
    return 'Berry stew (+48 hunger)';
  }
  if (pack.berries > 0) {
    pack.berries -= 1;
    survivor.hunger = Math.min(100, survivor.hunger + BERRY_HUNGER);
    return 'Berries (+20 hunger)';
  }
  return null;
}

export function hurtSurvivor(survivor, amount, fromX, fromY) {
  survivor.health = Math.max(0, survivor.health - amount);
  survivor.hurtT = 0.35;
  const dx = survivor.x - fromX;
  const dy = survivor.y - fromY;
  const len = Math.hypot(dx, dy) || 1;
  survivor.x += (dx / len) * 26;
  survivor.y += (dy / len) * 26;
  if (survivor.health <= 0) survivor.alive = false;
}

export function survivorHasTorchLight(survivor, pack, phase) {
  return survivor.torchBurn > 0 || (pack.torches > 0 && (phase === 'Night' || phase === 'Dusk'));
}
