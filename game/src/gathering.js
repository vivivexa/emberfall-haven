// Gathering: chop pines and oaks for wood, mine rocks for stone and pick
// berry bushes for food. Each swing shakes its target, throws chips and
// pops a floating gain, so gathering that leads to crafting reads at once.

import { GATHER_RANGE, WOOD_PER_TREE, STONE_PER_ROCK, BERRIES_PER_BUSH, SWING_SECONDS } from './tuning.js';
import { spawnWoodChips, spawnStoneChips, spawnBerrySparkle, addFloater } from './particles.js';

export function findGatherTarget(terrain, survivor) {
  let best = null;
  let bestDist = GATHER_RANGE;
  const consider = (kind, node) => {
    const dist = Math.hypot(node.x - survivor.x, node.y - survivor.y);
    if (dist < bestDist) {
      bestDist = dist;
      best = { kind, node, dist };
    }
  };
  for (const tree of terrain.trees) if (!tree.stump) consider('tree', tree);
  for (const rock of terrain.rocks) if (!rock.cracked) consider('rock', rock);
  for (const bush of terrain.bushes) if (bush.berries > 0) consider('bush', bush);
  return best;
}

export function gatherPromptFor(target) {
  if (!target) return null;
  if (target.kind === 'tree') return target.node.kind === 'pine' ? 'E — Chop pine' : 'E — Chop oak';
  if (target.kind === 'rock') return 'E — Mine rock';
  return 'E — Pick berries';
}

export function swingAtTarget(game, target) {
  const survivor = game.survivor;
  if (survivor.swingCooldown > 0) return null;
  survivor.swingT = 0;
  survivor.swingCooldown = SWING_SECONDS;
  survivor.facing = target.node.x >= survivor.x ? 1 : -1;
  if (target.kind === 'tree') return chopTree(game, target.node);
  if (target.kind === 'rock') return mineRock(game, target.node);
  return pickBerries(game, target.node);
}

function chopTree(game, tree) {
  tree.shakeT = 0.3;
  tree.hitsLeft -= game.survivor.axeTier >= 2 ? 2 : 1;
  spawnWoodChips(game.fx, tree.x, tree.y - 34, game.survivor.facing);
  if (tree.hitsLeft <= 0) {
    tree.stump = true;
    tree.fallT = 0;
    game.pack.wood += WOOD_PER_TREE;
    game.stats.chopped += 1;
    addFloater(game.fx, tree.x, tree.y - 96, `+${WOOD_PER_TREE} Wood`, 'gain');
    return { sound: 'fell', gained: 'wood' };
  }
  addFloater(game.fx, tree.x, tree.y - 96, 'Chop!', 'hit');
  return { sound: 'chop', gained: null };
}

function mineRock(game, rock) {
  rock.shakeT = 0.3;
  rock.hitsLeft -= 1;
  spawnStoneChips(game.fx, rock.x, rock.y - 16, game.survivor.facing);
  if (rock.hitsLeft <= 0) {
    rock.cracked = true;
    game.pack.stone += STONE_PER_ROCK;
    game.stats.mined += 1;
    addFloater(game.fx, rock.x, rock.y - 52, `+${STONE_PER_ROCK} Stone`, 'gain');
    return { sound: 'crack', gained: 'stone' };
  }
  addFloater(game.fx, rock.x, rock.y - 52, 'Mine!', 'hit');
  return { sound: 'mine', gained: null };
}

function pickBerries(game, bush) {
  bush.shakeT = 0.3;
  bush.berries = 0;
  bush.regrowT = 70;
  game.pack.berries += BERRIES_PER_BUSH;
  game.stats.picked += 1;
  spawnBerrySparkle(game.fx, bush.x, bush.y - 14);
  addFloater(game.fx, bush.x, bush.y - 48, `+${BERRIES_PER_BUSH} Berries`, 'food');
  return { sound: 'pick', gained: 'berries' };
}

export function updateGatherNodes(terrain, dt) {
  for (const tree of terrain.trees) {
    if (tree.shakeT > 0) tree.shakeT = Math.max(0, tree.shakeT - dt);
    if (tree.fallT >= 0 && tree.fallT < 1) tree.fallT = Math.min(1, tree.fallT + dt * 1.6);
  }
  for (const rock of terrain.rocks) {
    if (rock.shakeT > 0) rock.shakeT = Math.max(0, rock.shakeT - dt);
  }
  for (const bush of terrain.bushes) {
    if (bush.shakeT > 0) bush.shakeT = Math.max(0, bush.shakeT - dt);
    if (bush.berries <= 0 && bush.regrowT > 0) {
      bush.regrowT -= dt;
      if (bush.regrowT <= 0) bush.berries = 2;
    }
  }
}
