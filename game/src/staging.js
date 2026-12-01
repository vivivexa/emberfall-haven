// Screenshot staging: four frozen, deterministic scenes that show the whole
// survival loop — chopping by day with a wolf watching, holding the fire at
// night, crafting the haven bigger, and sprinting through a storm. Each
// scene is a real game state rendered by the game's own code, set from a
// seed so the same frame renders every time the page loads with ?shot=.

import { CAMP_X, CAMP_Y } from './tuning.js';
import { setCycleTo } from './daycycle.js';
import { setWeatherKind } from './weather.js';
import { buildCampfire, buildFenceSegment, buildTorchPost, fenceSlotPosition } from './camp.js';
import { spawnStalkingWolf } from './wolfpack.js';
import { spawnWoodChips, spawnFireSparks, spawnBuildPuff, spawnSplash, addFloater, ageParticlesTo } from './particles.js';

function buildHavenCamp(game, fenceSegments, postCount) {
  buildCampfire(game.camp);
  for (let i = 0; i < fenceSegments; i++) buildFenceSegment(game.camp);
  for (let i = 0; i < postCount; i++) buildTorchPost(game.camp);
  game.camp.tent = true;
  game.camp.bench = true;
}

function resetFx(game) {
  game.fx.bits = [];
  game.fx.floaters = [];
}

function heroPine(game) {
  return game.terrain.trees.reduce((best, tree) => {
    const dist = Math.hypot(tree.x - (CAMP_X - 330), tree.y - (CAMP_Y - 120));
    return !best || dist < best.dist ? { tree, dist } : best;
  }, null).tree;
}

export function stageHavenDay(game) {
  setCycleTo(game.cycle, 2, 10.5);
  setWeatherKind(game.weather, 'Clear');
  buildHavenCamp(game, 11, 2);
  game.survivor.axeTier = 2;
  game.survivor.health = 100;
  game.survivor.hunger = 78;
  game.pack.wood = 9;
  game.pack.stone = 5;
  game.pack.berries = 4;
  game.pack.torches = 1;
  game.pack.stews = 1;
  const pine = heroPine(game);
  pine.hitsLeft = 1;
  pine.shakeT = 0.22;
  game.survivor.x = pine.x + 54;
  game.survivor.y = pine.y + 40;
  game.survivor.facing = -1;
  game.survivor.swingT = 0.15;
  game.survivor.moving = false;
  resetFx(game);
  spawnWoodChips(game.fx, pine.x, pine.y - 34, -1);
  spawnFireSparks(game.fx, CAMP_X, CAMP_Y, 7);
  addFloater(game.fx, pine.x - 6, pine.y - 104, '+3 Wood', 'gain');
  ageParticlesTo(game.fx, 0.14);
  const watcher = spawnStalkingWolf(game.packWolves, 1520, 600, 0);
  watcher.facing = -1;
  game.banner = 'Day 2 — build before dark';
  game.bannerT = 3;
  game.prompt = 'E — Chop pine';
  game.camera.x = 560;
  game.camera.y = 400;
  game.animTime = 9.4;
}

export function stageHavenNight(game) {
  setCycleTo(game.cycle, 2, 22.67);
  setWeatherKind(game.weather, 'Clear');
  buildHavenCamp(game, 13, 2);
  game.survivor.axeTier = 2;
  game.survivor.health = 82;
  game.survivor.hunger = 34;
  game.survivor.torchBurn = 90;
  game.pack.wood = 7;
  game.pack.stone = 4;
  game.pack.berries = 2;
  game.pack.torches = 1;
  game.pack.stews = 1;
  game.survivor.x = CAMP_X + 46;
  game.survivor.y = CAMP_Y + 96;
  game.survivor.facing = 1;
  game.survivor.swingT = -1;
  resetFx(game);
  spawnFireSparks(game.fx, CAMP_X, CAMP_Y, 10);
  ageParticlesTo(game.fx, 0.2);
  const lunger = spawnStalkingWolf(game.packWolves, CAMP_X + 292, CAMP_Y + 66, 0);
  lunger.state = 'lunge';
  lunger.facing = -1;
  const snarler = spawnStalkingWolf(game.packWolves, CAMP_X + 238, CAMP_Y + 205, 1);
  snarler.state = 'snarl';
  snarler.facing = -1;
  const flanker = spawnStalkingWolf(game.packWolves, CAMP_X - 348, CAMP_Y + 58, 2);
  flanker.state = 'circle';
  flanker.facing = 1;
  const watcher = spawnStalkingWolf(game.packWolves, CAMP_X - 272, CAMP_Y - 238, 3);
  watcher.state = 'circle';
  watcher.facing = 1;
  game.banner = 'The pack circles the firelight!';
  game.bannerT = 3;
  game.prompt = 'Space — swing at the pack!';
  game.camera.x = 540;
  game.camera.y = 418;
  game.animTime = 14.2;
}

export function stageHavenCraft(game) {
  setCycleTo(game.cycle, 3, 15.33);
  setWeatherKind(game.weather, 'Clear');
  buildHavenCamp(game, 12, 2);
  game.survivor.axeTier = 2;
  game.survivor.health = 100;
  game.survivor.hunger = 72;
  game.pack.wood = 12;
  game.pack.stone = 7;
  game.pack.berries = 6;
  game.pack.torches = 2;
  game.pack.stews = 1;
  const slotPos = fenceSlotPosition(1);
  game.survivor.x = slotPos.x - 34;
  game.survivor.y = slotPos.y - 58;
  game.survivor.facing = 1;
  game.survivor.swingT = 0.2;
  game.craftOpen = true;
  game.lastCraftId = 'stoneaxe';
  game.lastCraftT = 2;
  resetFx(game);
  spawnBuildPuff(game.fx, slotPos.x, slotPos.y - 16);
  spawnFireSparks(game.fx, CAMP_X, CAMP_Y, 6);
  addFloater(game.fx, slotPos.x + 16, slotPos.y - 92, 'Fence built! 12/13', 'build');
  ageParticlesTo(game.fx, 0.16);
  game.banner = 'Stone axe crafted — chops faster';
  game.bannerT = 3;
  game.prompt = null;
  game.camera.x = 560;
  game.camera.y = 430;
  game.animTime = 11.8;
}

export function stageHavenStorm(game) {
  setCycleTo(game.cycle, 3, 18.83);
  setWeatherKind(game.weather, 'Storm');
  game.weather.flashT = 0.09;
  game.weather.boltSeed = 777;
  buildHavenCamp(game, 13, 2);
  game.survivor.axeTier = 2;
  game.survivor.health = 76;
  game.survivor.hunger = 48;
  game.survivor.torchBurn = 70;
  game.pack.wood = 8;
  game.pack.stone = 3;
  game.pack.berries = 3;
  game.pack.torches = 1;
  game.pack.stews = 1;
  game.survivor.x = 820;
  game.survivor.y = 1010;
  game.survivor.facing = 1;
  game.survivor.moving = true;
  game.survivor.sprinting = true;
  game.survivor.walkPhase = 4.2;
  game.survivor.swingT = -1;
  resetFx(game);
  const chaser = spawnStalkingWolf(game.packWolves, 600, 960, 0);
  chaser.state = 'lunge';
  chaser.facing = 1;
  const second = spawnStalkingWolf(game.packWolves, 560, 1062, 1);
  second.state = 'circle';
  second.facing = 1;
  // The haven felled a sprint lane along the path: stumps, no canopy cover.
  for (const tree of game.terrain.trees) {
    const nearSurvivor = Math.hypot(tree.x - game.survivor.x, tree.y - game.survivor.y) < 155;
    const nearWolf = Math.hypot(tree.x - chaser.x, tree.y - chaser.y) < 115 || Math.hypot(tree.x - second.x, tree.y - second.y) < 115;
    if (nearSurvivor || nearWolf) {
      tree.stump = true;
      tree.fallT = -1;
      tree.hitsLeft = 0;
    }
  }
  spawnSplash(game.fx, game.survivor.x - 16, game.survivor.y + 24);
  spawnSplash(game.fx, chaser.x, chaser.y + 18);
  spawnFireSparks(game.fx, CAMP_X, CAMP_Y, 6);
  ageParticlesTo(game.fx, 0.18);
  game.banner = 'Storm! Wolves grow bold — reach the fire!';
  game.bannerT = 3;
  game.prompt = 'Shift — sprint to the gate!';
  game.camera.x = 380;
  game.camera.y = 470;
  game.animTime = 17.6;
}

export function stageShotByName(game, name) {
  if (name === 'haven-day') stageHavenDay(game);
  else if (name === 'haven-night') stageHavenNight(game);
  else if (name === 'haven-craft') stageHavenCraft(game);
  else if (name === 'haven-storm') stageHavenStorm(game);
  else stageHavenDay(game);
  game.mode = 'shot';
}
