// Emberfall Haven main loop: gather by day, craft the haven, hold the
// firelight by night. This file wires the systems together — terrain,
// day cycle, weather, gathering, crafting, the wolf pack, painting and
// sound — and runs title, play, win and game-over states. Survive to the
// dawn of Day 4 and the haven holds.

import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, CAMP_X, CAMP_Y } from './tuning.js';
import { makeRng, seedFromQuery, shotFromQuery } from './seeded-rng.js';
import { generateTerrain, regrowTerrainAtDawn } from './terrain.js';
import { createDayCycle, updateDayCycle } from './daycycle.js';
import { createWeather, updateWeather, rollWeatherForPhase, weatherSpeedMult, weatherLightMult, weatherWolfBoldness } from './weather.js';
import { createSurvivor, createPack, moveSurvivor, updateVitals, eatFromPack, survivorHasTorchLight } from './survivor.js';
import { createParticles, updateParticles, spawnFireSparks, spawnSplash, addFloater } from './particles.js';
import { findGatherTarget, gatherPromptFor, swingAtTarget, updateGatherNodes } from './gathering.js';
import { createCamp, campBlockers, lightSources, survivorNearFire, updateCampFire, fenceSlotPosition, FENCE_SLOTS } from './camp.js';
import { CRAFT_RECIPES, craftRecipe } from './crafting.js';
import { createWolfPack, spawnPackForNight, updateWolfPack, swingHitsWolves, clearPackAtDawn } from './wolfpack.js';
import { createControls } from './controls.js';
import { createSound, startAudioOnGesture, playCue } from './sound.js';
import { drawGround, drawTree, drawRock, drawBush, drawCampfire, drawFenceSegmentForSlot, drawGateSignOnly, drawTorchPost, drawTent, drawWorkbench } from './painter-terrain.js';
import { drawSurvivor, drawWolf, drawParticles, drawFloaters } from './painter-actors.js';
import { drawLighting, drawWeatherEffects } from './lighting.js';
import { drawHud, drawTitleScreen, drawGameOver } from './hud.js';
import { stageShotByName } from './staging.js';

const canvas = document.getElementById('haven');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const input = createControls(canvas);
const sound = createSound();
const WIN_DAY = 4;

export function createGame(seed) {
  const game = {
    seed,
    rng: makeRng(seed * 31 + 7),
    terrain: generateTerrain(seed),
    cycle: createDayCycle(),
    weather: createWeather(),
    survivor: createSurvivor(),
    pack: createPack(),
    camp: createCamp(),
    packWolves: createWolfPack(),
    fx: createParticles(),
    camera: { x: CAMP_X - VIEW_W / 2, y: CAMP_Y - VIEW_H / 2 },
    mode: 'title',
    craftOpen: false,
    lastCraftId: null,
    lastCraftT: 0,
    banner: null,
    bannerT: 0,
    prompt: null,
    animTime: 0,
    lightSources: [],
    lightMult: 1,
    wolfBoldness: 1,
    survivorTorch: false,
    soundCue: null,
    sparkT: 0,
    stats: { chopped: 0, mined: 0, picked: 0, crafted: 0, drivenOff: 0 },
  };
  refreshLightState(game);
  return game;
}

function refreshLightState(game) {
  game.survivorTorch = survivorHasTorchLight(game.survivor, game.pack, game.cycle.phase) && game.survivor.torchBurn > 0;
  game.lightMult = weatherLightMult(game.weather);
  game.wolfBoldness = weatherWolfBoldness(game.weather);
  game.lightSources = lightSources(game.camp, game.survivor, game.survivorTorch);
}

function terrainBlockers(game) {
  const blockers = campBlockers(game.camp);
  for (const tree of game.terrain.trees) if (!tree.stump) blockers.push({ x: tree.x, y: tree.y, r: 16 * tree.scale });
  for (const rock of game.terrain.rocks) if (!rock.cracked) blockers.push({ x: rock.x, y: rock.y, r: 22 * rock.scale });
  return blockers;
}

function setBanner(game, text) {
  game.banner = text;
  game.bannerT = 3.2;
  if (statusLine) statusLine.textContent = text;
}

function startRun(game) {
  game.mode = 'playing';
  setBanner(game, 'Day 1 — gather wood and stone before dark');
  playCue(sound, 'dawn');
}

function handlePhaseEvents(game, events) {
  for (const event of events) {
    if (event.type === 'phase') {
      rollWeatherForPhase(game.weather, game.rng, event.phase);
      if (event.phase === 'Dusk') {
        const count = spawnPackForNight(game.packWolves, game.cycle.day, game.rng);
        setBanner(game, `Dusk — a pack of ${count} is coming!`);
        playCue(sound, 'dusk');
      } else if (event.phase === 'Night') {
        setBanner(game, 'Night — stay in the firelight!');
        playCue(sound, 'snarl');
      } else if (event.phase === 'Day') {
        setBanner(game, 'Daylight — gather and build');
      }
    }
    if (event.type === 'newDay') {
      clearPackAtDawn(game.packWolves);
      regrowTerrainAtDawn(game.terrain, game.rng);
      if (game.cycle.day >= WIN_DAY) {
        game.mode = 'won';
        setBanner(game, 'The haven holds!');
      } else {
        setBanner(game, `Dawn of Day ${game.cycle.day} — you survived!`);
      }
      playCue(sound, 'dawn');
    }
  }
}

function updatePlaying(game, dt) {
  game.animTime += dt;
  if (game.bannerT > 0) game.bannerT = Math.max(0, game.bannerT - dt);
  if (game.lastCraftT > 0) game.lastCraftT = Math.max(0, game.lastCraftT - dt);

  const events = [];
  updateDayCycle(game.cycle, dt, events);
  handlePhaseEvents(game, events);
  const weatherCue = updateWeather(game.weather, dt, game.rng);
  if (weatherCue) playCue(sound, weatherCue);

  moveSurvivor(game.survivor, input, dt, terrainBlockers(game), weatherSpeedMult(game.weather));

  const target = findGatherTarget(game.terrain, game.survivor);
  game.prompt = game.craftOpen ? 'Press 1-8 to craft · C to close' : gatherPromptFor(target) || (game.cycle.phase === 'Night' ? 'Space — swing at the pack!' : 'C — craft · Q — eat');

  if (input.craftPressed) game.craftOpen = !game.craftOpen;
  if (game.craftOpen && input.craftKey) {
    const recipe = CRAFT_RECIPES.find((r) => r.key === input.craftKey);
    if (recipe) {
      const result = craftRecipe(game, recipe);
      if (result.ok) {
        game.lastCraftId = recipe.id;
        game.lastCraftT = 2;
        setBanner(game, result.message);
        playCue(sound, 'craft');
      } else {
        addFloater(game.fx, game.survivor.x, game.survivor.y - 64, result.reason, 'hurt');
      }
    }
  }
  if (input.eatPressed) {
    const ate = eatFromPack(game.survivor, game.pack);
    if (ate) {
      addFloater(game.fx, game.survivor.x, game.survivor.y - 64, ate, 'food');
      playCue(sound, 'eat');
    }
  }

  const wantsSwing = input.gatherPressed || input.swingPressed;
  if (wantsSwing && game.survivor.swingCooldown <= 0) {
    startAudioOnGesture(sound);
    if (target && (input.gatherPressed || input.swingPressed)) {
      const result = swingAtTarget(game, target);
      if (result) playCue(sound, result.sound);
      swingHitsWolves(game);
    } else {
      game.survivor.swingT = 0;
      game.survivor.swingCooldown = 0.38;
      if (input.clickX >= 0) {
        const worldClickX = input.clickX + game.camera.x;
        game.survivor.facing = worldClickX >= game.survivor.x ? 1 : -1;
      }
      if (swingHitsWolves(game)) playCue(sound, 'chop');
    }
  }
  input.clearClick();

  updateGatherNodes(game.terrain, dt);
  updateCampFire(game.camp, dt, game.pack);

  if (game.survivor.torchBurn <= 0 && game.pack.torches > 0 && (game.cycle.phase === 'Night' || game.cycle.phase === 'Dusk')) {
    game.pack.torches -= 1;
    game.survivor.torchBurn = 120;
    addFloater(game.fx, game.survivor.x, game.survivor.y - 64, 'Torch lit!', 'build');
  }
  refreshLightState(game);

  const nearFire = survivorNearFire(game.camp, game.survivor);
  updateVitals(game.survivor, dt, nearFire);
  if (nearFire && game.camp.tent && game.survivor.hunger > 25) {
    game.survivor.health = Math.min(100, game.survivor.health + 2.2 * dt);
  }

  game.soundCue = null;
  updateWolfPack(game, dt);
  if (game.soundCue) playCue(sound, game.soundCue);

  game.sparkT -= dt;
  if (game.sparkT <= 0) {
    game.sparkT = 0.22;
    if (game.camp.fire && game.camp.fire.lit) spawnFireSparks(game.fx, game.camp.fire.x, game.camp.fire.y, 1);
    if (game.weather.rain > 0.4 && game.rng() < 0.5) {
      spawnSplash(game.fx, game.survivor.x + (game.rng() - 0.5) * 300, game.survivor.y + (game.rng() - 0.5) * 200);
    }
  }
  updateParticles(game.fx, dt);

  const targetCamX = Math.max(0, Math.min(WORLD_W - VIEW_W, game.survivor.x - VIEW_W / 2));
  const targetCamY = Math.max(0, Math.min(WORLD_H - VIEW_H, game.survivor.y - VIEW_H / 2));
  game.camera.x += (targetCamX - game.camera.x) * Math.min(1, dt * 5);
  game.camera.y += (targetCamY - game.camera.y) * Math.min(1, dt * 5);

  if (!game.survivor.alive) {
    game.mode = 'over';
    setBanner(game, 'The haven falls');
  }
}

function collectDrawables(game) {
  const items = [];
  const cam = game.camera;
  const visible = (x, y, pad) => x > cam.x - pad && x < cam.x + VIEW_W + pad && y > cam.y - pad && y < cam.y + VIEW_H + pad;
  for (const tree of game.terrain.trees) if (visible(tree.x, tree.y, 170)) items.push({ y: tree.y, draw: () => drawTree(ctx, tree, game.animTime) });
  for (const rock of game.terrain.rocks) if (visible(rock.x, rock.y, 80)) items.push({ y: rock.y + 6, draw: () => drawRock(ctx, rock, game.animTime) });
  for (const bush of game.terrain.bushes) if (visible(bush.x, bush.y, 70)) items.push({ y: bush.y + 4, draw: () => drawBush(ctx, bush, game.animTime) });
  items.push({ y: CAMP_Y + 14, draw: () => drawCampfire(ctx, game) });
  if (game.camp.tent) items.push({ y: CAMP_Y - 14, draw: () => drawTent(ctx, game) });
  if (game.camp.bench) items.push({ y: CAMP_Y + 92, draw: () => drawWorkbench(ctx, game) });
  for (const post of game.camp.posts) items.push({ y: post.y + 4, draw: () => drawTorchPost(ctx, post, game.animTime) });
  for (let slot = 0; slot < FENCE_SLOTS; slot++) {
    if (!game.camp.fenceSlots[slot]) continue;
    const pos = fenceSlotPosition(slot);
    items.push({ y: pos.y + 8, draw: () => drawFenceSegmentForSlot(ctx, slot) });
  }
  items.push({ y: CAMP_Y + 190, draw: () => drawGateSignOnly(ctx, game) });
  for (const wolf of game.packWolves.wolves) items.push({ y: wolf.y + 18, draw: () => drawWolf(ctx, wolf, game) });
  items.push({ y: game.survivor.y + 26, draw: () => drawSurvivor(ctx, game) });
  items.sort((a, b) => a.y - b.y);
  return items;
}

function render(game) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  ctx.save();
  ctx.translate(-game.camera.x, -game.camera.y);
  drawGround(ctx, game);
  for (const item of collectDrawables(game)) item.draw();
  drawParticles(ctx, game);
  ctx.restore();
  drawLighting(ctx, game);
  drawWeatherEffects(ctx, game);
  ctx.save();
  ctx.translate(-game.camera.x, -game.camera.y);
  drawFloaters(ctx, game);
  ctx.restore();
  if (game.mode === 'title') drawTitleScreen(ctx, game);
  else if (game.mode === 'over') { drawHud(ctx, game); drawGameOver(ctx, game, false); }
  else if (game.mode === 'won') { drawHud(ctx, game); drawGameOver(ctx, game, true); }
  else drawHud(ctx, game);
}

function stageTitleBackdrop(game) {
  game.cycle.hour = 6.6;
  game.cycle.phase = 'Dawn';
  game.camp.fire = { x: CAMP_X, y: CAMP_Y, lit: true, fuel: 100 };
  game.camp.tent = true;
  game.camp.fenceSlots[7] = true;
  game.camp.fenceSlots[8] = true;
  game.camp.fenceSlots[9] = true;
  game.survivor.x = CAMP_X - 70;
  game.survivor.y = CAMP_Y + 60;
  game.survivor.facing = 1;
  game.camera.x = CAMP_X - VIEW_W / 2;
  game.camera.y = CAMP_Y - VIEW_H / 2 - 40;
  refreshLightState(game);
}

const seed = seedFromQuery(window.location.search);
const shotName = shotFromQuery(window.location.search);
let game = createGame(seed);
if (shotName) {
  stageShotByName(game, shotName);
  refreshLightState(game);
} else {
  stageTitleBackdrop(game);
}
window.__emberfall = game;

let lastStamp = null;
function frame(stamp) {
  requestAnimationFrame(frame);
  if (lastStamp === null) lastStamp = stamp;
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  input.poll();
  if (game.mode === 'shot') {
    render(game);
    return;
  }
  if (game.mode === 'title') {
    game.animTime += dt;
    if (input.confirmPressed || input.clicked) {
      startAudioOnGesture(sound);
      game = createGame(seed);
      window.__emberfall = game;
      startRun(game);
    }
    render(game);
    return;
  }
  if (game.mode === 'over' || game.mode === 'won') {
    game.animTime += dt;
    if (input.restartPressed || input.confirmPressed) {
      game = createGame(seed);
      window.__emberfall = game;
      startRun(game);
    }
    render(game);
    return;
  }
  if (input.restartPressed) {
    game = createGame(seed);
    window.__emberfall = game;
    startRun(game);
    render(game);
    return;
  }
  updatePlaying(game, dt);
  render(game);
}
requestAnimationFrame(frame);
