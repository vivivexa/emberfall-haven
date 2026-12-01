// Haven terrain: a seeded ashfall forest around a camp clearing, with a
// pond, a winding dirt path, flower meadows, berry bushes, pines and oaks.
// Fixed anchors keep the haven readable in every screenshot; the seeded
// scatter fills the forest beyond them without covering the camp or pond.

import { makeRng, rngRange, rngInt } from './seeded-rng.js';
import { WORLD_W, WORLD_H, CAMP_X, CAMP_Y, POND_X, POND_Y, POND_RX, POND_RY } from './tuning.js';

export function generateTerrain(seed) {
  const rng = makeRng(seed * 7919 + 13);
  const terrain = {
    seed,
    grassPatches: [],
    flowerMeadows: [],
    grassTufts: [],
    trees: [],
    rocks: [],
    bushes: [],
    reeds: [],
    pathStones: [],
    embers: [],
  };
  scatterGrassPatches(terrain, rng);
  scatterFlowerMeadows(terrain, rng);
  scatterGrassTufts(terrain, rng);
  scatterForest(terrain, rng);
  scatterRocksAndBushes(terrain, rng);
  scatterPondReeds(terrain, rng);
  scatterPathStones(terrain, rng);
  scatterDriftingEmbers(terrain, rng);
  return terrain;
}

function clearOfAnchors(x, y, margin) {
  const campD = Math.hypot(x - CAMP_X, y - CAMP_Y);
  if (campD < 300 + margin) return false;
  const pondD = ((x - POND_X) / (POND_RX + margin)) ** 2 + ((y - POND_Y) / (POND_RY + margin)) ** 2;
  if (pondD < 1) return false;
  return x > 70 && x < WORLD_W - 70 && y > 70 && y < WORLD_H - 70;
}

function scatterGrassPatches(terrain, rng) {
  for (let i = 0; i < 90; i++) {
    terrain.grassPatches.push({
      x: rngRange(rng, 0, WORLD_W),
      y: rngRange(rng, 0, WORLD_H),
      r: rngRange(rng, 60, 190),
      tone: rng(),
    });
  }
}

function scatterFlowerMeadows(terrain, rng) {
  const meadowSpots = [
    { x: 820, y: 1120 }, { x: 1500, y: 520 }, { x: 2050, y: 760 },
    { x: 620, y: 560 }, { x: 1320, y: 1280 }, { x: 2260, y: 1240 },
  ];
  for (const spot of meadowSpots) {
    const blooms = [];
    const count = rngInt(rng, 26, 40);
    for (let i = 0; i < count; i++) {
      blooms.push({
        x: spot.x + rngRange(rng, -150, 150),
        y: spot.y + rngRange(rng, -70, 70),
        hue: rng(),
        size: rngRange(rng, 2.4, 4.4),
      });
    }
    terrain.flowerMeadows.push({ x: spot.x, y: spot.y, blooms });
  }
}

function scatterGrassTufts(terrain, rng) {
  for (let i = 0; i < 260; i++) {
    terrain.grassTufts.push({
      x: rngRange(rng, 20, WORLD_W - 20),
      y: rngRange(rng, 20, WORLD_H - 20),
      lean: rngRange(rng, -0.4, 0.4),
      size: rngRange(rng, 7, 14),
    });
  }
}

function scatterForest(terrain, rng) {
  let placed = 0;
  let guard = 0;
  while (placed < 150 && guard < 3000) {
    guard++;
    const x = rngRange(rng, 80, WORLD_W - 80);
    const y = rngRange(rng, 80, WORLD_H - 80);
    if (!clearOfAnchors(x, y, 10)) continue;
    if (terrain.trees.some((t) => Math.hypot(t.x - x, t.y - y) < 78)) continue;
    terrain.trees.push(makeTree(rng, x, y));
    placed++;
  }
  // A hero pine west of the haven: the tree the cover screenshot chops.
  terrain.trees.push(makeTree(rng, CAMP_X - 330, CAMP_Y - 120, 'pine'));
  terrain.trees.push(makeTree(rng, CAMP_X - 250, CAMP_Y + 210, 'oak'));
  terrain.trees.push(makeTree(rng, CAMP_X + 380, CAMP_Y - 260, 'pine'));
}

function makeTree(rng, x, y, forcedKind) {
  return {
    x, y,
    kind: forcedKind || (rng() < 0.55 ? 'pine' : 'oak'),
    scale: rngRange(rng, 0.85, 1.3),
    hitsLeft: 3,
    shakeT: 0,
    fallT: -1,
    stump: false,
    regrowT: 0,
    sway: rngRange(rng, 0, 6.28),
  };
}

function scatterRocksAndBushes(terrain, rng) {
  for (let i = 0; i < 34; i++) {
    const x = rngRange(rng, 90, WORLD_W - 90);
    const y = rngRange(rng, 90, WORLD_H - 90);
    if (!clearOfAnchors(x, y, 0)) continue;
    terrain.rocks.push({ x, y, scale: rngRange(rng, 0.7, 1.25), hitsLeft: 3, shakeT: 0, cracked: false });
  }
  terrain.rocks.push({ x: CAMP_X + 300, y: CAMP_Y + 260, scale: 1.1, hitsLeft: 3, shakeT: 0, cracked: false });
  for (let i = 0; i < 26; i++) {
    const x = rngRange(rng, 90, WORLD_W - 90);
    const y = rngRange(rng, 90, WORLD_H - 90);
    if (!clearOfAnchors(x, y, -40)) continue;
    terrain.bushes.push({ x, y, scale: rngRange(rng, 0.8, 1.2), berries: 2, regrowT: 0, shakeT: 0 });
  }
  terrain.bushes.push({ x: CAMP_X - 180, y: CAMP_Y + 300, scale: 1.1, berries: 2, regrowT: 0, shakeT: 0 });
  terrain.bushes.push({ x: POND_X - 320, y: POND_Y - 60, scale: 1, berries: 2, regrowT: 0, shakeT: 0 });
}

function scatterPondReeds(terrain, rng) {
  for (let i = 0; i < 26; i++) {
    const angle = rngRange(rng, 0, Math.PI * 2);
    terrain.reeds.push({
      x: POND_X + Math.cos(angle) * POND_RX * rngRange(rng, 0.92, 1.05),
      y: POND_Y + Math.sin(angle) * POND_RY * rngRange(rng, 0.92, 1.05),
      size: rngRange(rng, 12, 22),
      lean: rngRange(rng, -0.3, 0.3),
    });
  }
}

export function dirtPathPoints() {
  return [
    { x: 240, y: 1240 }, { x: 620, y: 1080 }, { x: 950, y: 940 },
    { x: CAMP_X, y: CAMP_Y + 40 }, { x: 1420, y: 900 },
    { x: POND_X - 190, y: POND_Y - 40 }, { x: 2050, y: 1180 }, { x: 2380, y: 1320 },
  ];
}

function scatterPathStones(terrain, rng) {
  const pts = dirtPathPoints();
  for (let s = 0; s < pts.length - 1; s++) {
    const a = pts[s];
    const b = pts[s + 1];
    const steps = 14;
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      terrain.pathStones.push({
        x: a.x + (b.x - a.x) * t + rngRange(rng, -34, 34),
        y: a.y + (b.y - a.y) * t + rngRange(rng, -20, 20),
        r: rngRange(rng, 3, 7),
      });
    }
  }
}

function scatterDriftingEmbers(terrain, rng) {
  for (let i = 0; i < 46; i++) {
    terrain.embers.push({
      x: rngRange(rng, 0, WORLD_W),
      y: rngRange(rng, 0, WORLD_H),
      phase: rngRange(rng, 0, 6.28),
      speed: rngRange(rng, 4, 11),
    });
  }
}

export function insidePond(x, y, pad = 0) {
  const dx = (x - POND_X) / (POND_RX + pad);
  const dy = (y - POND_Y) / (POND_RY + pad);
  return dx * dx + dy * dy < 1;
}

export function regrowTerrainAtDawn(terrain, rng) {
  for (const tree of terrain.trees) {
    if (tree.stump && rng() < 0.45) {
      tree.stump = false;
      tree.hitsLeft = 3;
      tree.fallT = -1;
    }
  }
  for (const bush of terrain.bushes) {
    if (bush.berries <= 0) bush.berries = 2;
  }
  for (const rock of terrain.rocks) {
    if (rock.cracked && rng() < 0.5) {
      rock.cracked = false;
      rock.hitsLeft = 3;
    }
  }
}
