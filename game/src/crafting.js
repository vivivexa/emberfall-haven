// Crafting answers danger: gathered wood and stone become fire, fences,
// torch posts, a workbench, a stone axe, stew and a tent. Every recipe
// spends one resource to save another, and the panel shows the trade plainly.

import { buildCampfire, buildFenceSegment, buildTorchPost, fenceCount, fenceComplete, FENCE_SLOTS } from './camp.js';
import { spawnBuildPuff, addFloater } from './particles.js';

export const CRAFT_RECIPES = [
  { id: 'campfire', name: 'Campfire', key: '1', wood: 4, stone: 2, berries: 0, effect: 'Light, warmth, heals nearby' },
  { id: 'torch', name: 'Torch', key: '2', wood: 2, stone: 0, berries: 0, effect: 'Carry light into the dark' },
  { id: 'fence', name: 'Fence', key: '3', wood: 3, stone: 0, berries: 0, effect: 'Ring segment — blocks wolves' },
  { id: 'post', name: 'Torch post', key: '4', wood: 3, stone: 1, berries: 0, effect: 'Fixed light at the fence line' },
  { id: 'bench', name: 'Workbench', key: '5', wood: 5, stone: 2, berries: 0, effect: 'Unlocks the stone axe' },
  { id: 'stoneaxe', name: 'Stone axe', key: '6', wood: 2, stone: 3, berries: 0, effect: 'Chops faster, drives wolves off' },
  { id: 'stew', name: 'Berry stew', key: '7', wood: 0, stone: 0, berries: 3, effect: 'Cooked at fire: +48 hunger' },
  { id: 'tent', name: 'Tent', key: '8', wood: 6, stone: 2, berries: 0, effect: 'Rest heals twice as fast' },
];

export function recipeCostLabel(recipe) {
  const parts = [];
  if (recipe.wood) parts.push(`${recipe.wood} wood`);
  if (recipe.stone) parts.push(`${recipe.stone} stone`);
  if (recipe.berries) parts.push(`${recipe.berries} berries`);
  return parts.join(' + ');
}

export function recipeBlocker(game, recipe) {
  const pack = game.pack;
  const camp = game.camp;
  if (recipe.id === 'campfire' && camp.fire) return 'Built';
  if (recipe.id === 'fence' && fenceComplete(camp)) return 'Ring complete';
  if (recipe.id === 'bench' && camp.bench) return 'Built';
  if (recipe.id === 'tent' && camp.tent) return 'Built';
  if (recipe.id === 'stoneaxe' && game.survivor.axeTier >= 2) return 'Crafted';
  if (recipe.id === 'stoneaxe' && !camp.bench) return 'Needs workbench';
  if (recipe.id === 'stew' && !camp.fire) return 'Needs campfire';
  if (pack.wood < recipe.wood || pack.stone < recipe.stone || pack.berries < recipe.berries) return 'Need more';
  return null;
}

export function craftRecipe(game, recipe) {
  const blocker = recipeBlocker(game, recipe);
  if (blocker) return { ok: false, reason: blocker };
  game.pack.wood -= recipe.wood;
  game.pack.stone -= recipe.stone;
  game.pack.berries -= recipe.berries;
  game.stats.crafted += 1;
  const survivor = game.survivor;
  let builtAt = { x: survivor.x, y: survivor.y - 20 };
  let message = `${recipe.name} crafted!`;
  if (recipe.id === 'campfire') {
    const fire = buildCampfire(game.camp);
    builtAt = { x: fire.x, y: fire.y };
    message = 'Campfire lit!';
  } else if (recipe.id === 'torch') {
    game.pack.torches += 1;
    survivor.torchBurn = 120;
    message = 'Torch lit!';
  } else if (recipe.id === 'fence') {
    const pos = buildFenceSegment(game.camp);
    if (pos) builtAt = pos;
    message = `Fence built! ${fenceCount(game.camp)}/${FENCE_SLOTS - 1}`;
  } else if (recipe.id === 'post') {
    const post = buildTorchPost(game.camp);
    builtAt = { x: post.x, y: post.y };
    message = 'Torch post raised!';
  } else if (recipe.id === 'bench') {
    game.camp.bench = true;
    builtAt = { x: game.camp.fire ? game.camp.fire.x + 150 : survivor.x, y: survivor.y };
    message = 'Workbench built!';
  } else if (recipe.id === 'stoneaxe') {
    survivor.axeTier = 2;
    message = 'Stone axe crafted!';
  } else if (recipe.id === 'stew') {
    game.pack.stews += 1;
    message = 'Berry stew cooked!';
  } else if (recipe.id === 'tent') {
    game.camp.tent = true;
    message = 'Tent pitched!';
  }
  spawnBuildPuff(game.fx, builtAt.x, builtAt.y);
  addFloater(game.fx, builtAt.x, builtAt.y - 54, message, 'build');
  return { ok: true, message, builtAt };
}

export function objectiveForState(game) {
  const camp = game.camp;
  const pack = game.pack;
  const phase = game.cycle.phase;
  if (phase === 'Night') return 'Survive the night — stay in the firelight';
  if (phase === 'Dusk') return 'Dusk — get inside the fence before dark';
  if (!camp.fire) return pack.wood >= 4 && pack.stone >= 2 ? 'Press C — craft the campfire' : 'Gather 4 wood + 2 stone for a campfire';
  if (fenceCount(camp) < 6) return 'Build the fence ring before dark (C, then 3)';
  if (!camp.bench) return 'Raise a workbench for the stone axe (C, then 5)';
  if (game.survivor.axeTier < 2) return 'Craft the stone axe (C, then 6)';
  if (game.survivor.hunger < 35) return 'Hungry — pick berries, cook stew at the fire';
  return 'Stock wood and food — the pack grows each night';
}
