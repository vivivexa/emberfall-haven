// The wolf pack: a leader and flankers that stalk the treeline by day and
// hunt by night. Wolves circle outside the firelight, lunge when the
// survivor strays, snarl at the fence line and flee a swung stone axe.
// Storms make them bolder; torch posts push their circle back.

import {
  WOLF_RADIUS, WOLF_STALK_SPEED, WOLF_LUNGE_SPEED, WOLF_BITE_RANGE,
  WOLF_BITE_DAMAGE, WOLF_BITE_COOLDOWN, WOLF_HEALTH, packSizeForDay,
  WORLD_W, WORLD_H, CAMP_X, CAMP_Y,
} from './tuning.js';
import { lightStrengthAt, fenceBlocksLine } from './camp.js';
import { hurtSurvivor } from './survivor.js';
import { spawnHitFlash, addFloater } from './particles.js';
import { insidePond } from './terrain.js';

export function createWolfPack() {
  return { wolves: [], spawnedForNight: -1, drivenOff: 0 };
}

export function spawnPackForNight(pack, day, rng) {
  pack.wolves = [];
  pack.spawnedForNight = day;
  const count = packSizeForDay(day);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + rng() * 0.6;
    pack.wolves.push(createWolf(
      CAMP_X + Math.cos(angle) * 620,
      CAMP_Y + Math.sin(angle) * 460,
      i,
      angle,
    ));
  }
  return count;
}

export function spawnStalkingWolf(pack, x, y, slot) {
  const wolf = createWolf(x, y, slot || 0, Math.atan2(y - CAMP_Y, x - CAMP_X));
  wolf.state = 'stalk';
  pack.wolves.push(wolf);
  return wolf;
}

function createWolf(x, y, slot, orbitAngle) {
  return {
    x, y, vx: 0, vy: 0,
    facing: x < CAMP_X ? 1 : -1,
    slot,
    orbitAngle,
    state: 'circle',
    health: WOLF_HEALTH,
    biteCooldown: 0,
    lungeT: 0,
    fleeT: 0,
    trotPhase: slot * 1.7,
    hurtT: 0,
  };
}

export function updateWolfPack(game, dt) {
  const pack = game.packWolves;
  const survivor = game.survivor;
  const hunting = game.cycle.phase === 'Night' || game.cycle.phase === 'Dusk';
  for (const wolf of pack.wolves) {
    if (wolf.biteCooldown > 0) wolf.biteCooldown -= dt;
    if (wolf.hurtT > 0) wolf.hurtT = Math.max(0, wolf.hurtT - dt);
    wolf.trotPhase += dt * 9;
    const toSurvivor = Math.hypot(survivor.x - wolf.x, survivor.y - wolf.y);
    const light = lightStrengthAt(game.lightSources, wolf.x, wolf.y, game.lightMult);
    const fenced = fenceBlocksLine(game.camp, wolf.x, wolf.y, survivor.x, survivor.y);
    if (wolf.fleeT > 0) {
      wolf.fleeT -= dt;
      moveWolf(wolf, wolf.x - survivor.x, wolf.y - survivor.y, WOLF_LUNGE_SPEED * 0.8, dt, game);
      continue;
    }
    if (!hunting) {
      wolf.state = 'stalk';
      holdStalkingDistance(wolf, survivor, dt, game);
      continue;
    }
    const fearLine = 0.34 / game.wolfBoldness;
    if (light > fearLine && toSurvivor > WOLF_BITE_RANGE + 30) {
      wolf.state = 'circle';
      circleAtLightEdge(wolf, survivor, dt, game);
      continue;
    }
    if (fenced) {
      wolf.state = 'snarl';
      circleAtLightEdge(wolf, survivor, dt, game);
      tryBite(game, wolf, toSurvivor, true);
      continue;
    }
    if (wolf.lungeT > 0) {
      wolf.lungeT -= dt;
      moveWolf(wolf, survivor.x - wolf.x, survivor.y - wolf.y, WOLF_LUNGE_SPEED, dt, game);
      tryBite(game, wolf, toSurvivor, false);
      continue;
    }
    wolf.state = 'circle';
    const orbitRadius = 215 - game.wolfBoldness * 22;
    if (toSurvivor > orbitRadius + 40) {
      moveWolf(wolf, survivor.x - wolf.x, survivor.y - wolf.y, WOLF_STALK_SPEED, dt, game);
    } else {
      circleAtLightEdge(wolf, survivor, dt, game);
      const lungeChance = dt * 0.22 * game.wolfBoldness;
      if (game.rng() < lungeChance && toSurvivor < 320) {
        wolf.state = 'lunge';
        wolf.lungeT = 0.55;
      }
    }
  }
  pack.wolves = pack.wolves.filter((wolf) => wolf.health > 0);
}

function holdStalkingDistance(wolf, survivor, dt, game) {
  const dist = Math.hypot(survivor.x - wolf.x, survivor.y - wolf.y);
  if (dist < 400) moveWolf(wolf, wolf.x - survivor.x, wolf.y - survivor.y, WOLF_STALK_SPEED * 0.7, dt, game);
  else if (dist > 520) moveWolf(wolf, survivor.x - wolf.x, survivor.y - wolf.y, WOLF_STALK_SPEED * 0.6, dt, game);
}

function circleAtLightEdge(wolf, survivor, dt, game) {
  const dir = wolf.slot % 2 === 0 ? 1 : -1;
  wolf.orbitAngle += dt * 0.55 * dir;
  const radius = 235 + (wolf.slot % 3) * 34;
  const tx = survivor.x + Math.cos(wolf.orbitAngle) * radius;
  const ty = survivor.y + Math.sin(wolf.orbitAngle) * radius * 0.8;
  moveWolf(wolf, tx - wolf.x, ty - wolf.y, WOLF_STALK_SPEED, dt, game);
}

function moveWolf(wolf, dx, dy, speed, dt, game) {
  const len = Math.hypot(dx, dy) || 1;
  const nx = wolf.x + (dx / len) * speed * dt;
  const ny = wolf.y + (dy / len) * speed * dt;
  if (!insidePond(nx, ny, -4)) {
    wolf.x = Math.max(30, Math.min(WORLD_W - 30, nx));
    wolf.y = Math.max(40, Math.min(WORLD_H - 20, ny));
  }
  wolf.facing = dx < -4 ? -1 : dx > 4 ? 1 : wolf.facing;
  wolf.vx = dx / len;
  wolf.vy = dy / len;
}

function tryBite(game, wolf, dist, throughFence) {
  if (dist > WOLF_BITE_RANGE + (throughFence ? 26 : 0)) return;
  if (wolf.biteCooldown > 0) return;
  wolf.biteCooldown = WOLF_BITE_COOLDOWN;
  wolf.state = 'lunge';
  if (throughFence) {
    addFloater(game.fx, wolf.x, wolf.y - 44, 'Fence holds!', 'build');
    game.soundCue = 'snarl';
    return;
  }
  hurtSurvivor(game.survivor, WOLF_BITE_DAMAGE, wolf.x, wolf.y);
  spawnHitFlash(game.fx, game.survivor.x, game.survivor.y - 20);
  addFloater(game.fx, game.survivor.x, game.survivor.y - 64, `-${WOLF_BITE_DAMAGE} Health`, 'hurt');
  game.soundCue = 'bite';
}

export function swingHitsWolves(game) {
  const survivor = game.survivor;
  let hitAny = false;
  for (const wolf of game.packWolves.wolves) {
    const dx = wolf.x - survivor.x;
    const dy = wolf.y - survivor.y;
    const dist = Math.hypot(dx, dy);
    const inFront = Math.sign(dx) === survivor.facing || dist < 44;
    if (dist < 86 && inFront) {
      wolf.health -= survivor.axeTier >= 2 ? 2 : 1;
      wolf.hurtT = 0.3;
      wolf.fleeT = wolf.health <= 0 ? 2.2 : 0.9;
      spawnHitFlash(game.fx, wolf.x, wolf.y - 18);
      hitAny = true;
      if (wolf.health <= 0) {
        game.packWolves.drivenOff += 1;
        game.stats.drivenOff += 1;
        addFloater(game.fx, wolf.x, wolf.y - 52, 'Wolf driven off!', 'gain');
      } else {
        addFloater(game.fx, wolf.x, wolf.y - 52, 'Hit!', 'hit');
      }
    }
  }
  return hitAny;
}

export function nearestWolfDistance(pack, x, y) {
  let best = Infinity;
  for (const wolf of pack.wolves) {
    best = Math.min(best, Math.hypot(wolf.x - x, wolf.y - y));
  }
  return best;
}

export function wolvesNearCount(pack, x, y, radius) {
  return pack.wolves.filter((wolf) => Math.hypot(wolf.x - x, wolf.y - y) < radius).length;
}

export function clearPackAtDawn(pack) {
  pack.wolves = [];
  pack.spawnedForNight = -1;
}
