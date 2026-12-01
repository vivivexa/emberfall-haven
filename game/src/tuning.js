// Emberfall Haven tuning: every number that shapes a run lives here, so the
// survival balance reads in one place. Gather by day, build the haven, then
// spend what you gathered to stay inside the firelight while the pack hunts.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 2560;
export const WORLD_H = 1600;

export const CAMP_X = 1180;
export const CAMP_Y = 780;
export const POND_X = 1760;
export const POND_Y = 1040;
export const POND_RX = 270;
export const POND_RY = 155;

export const DAY_SECONDS = 300;
export const START_HOUR = 8.2;

export const SURVIVOR_SPEED = 215;
export const SURVIVOR_SPRINT = 315;
export const SURVIVOR_RADIUS = 20;
export const SWING_SECONDS = 0.38;
export const GATHER_RANGE = 92;

export const HUNGER_PER_SECOND = 0.55;
export const SPRINT_HUNGER_MULT = 1.9;
export const STARVE_HEALTH_PER_SECOND = 1.6;
export const FIRE_HEAL_PER_SECOND = 2.2;
export const BERRY_HUNGER = 20;
export const STEW_HUNGER = 48;
export const STEW_HEALTH = 16;

export const TREE_HITS = 3;
export const ROCK_HITS = 3;
export const WOOD_PER_TREE = 3;
export const STONE_PER_ROCK = 2;
export const BERRIES_PER_BUSH = 2;

export const FIRE_LIGHT = 300;
export const TORCH_LIGHT = 190;
export const POST_LIGHT = 170;
export const STORM_LIGHT_MULT = 0.68;

export const WOLF_RADIUS = 24;
export const WOLF_STALK_SPEED = 118;
export const WOLF_LUNGE_SPEED = 340;
export const WOLF_BITE_RANGE = 52;
export const WOLF_BITE_DAMAGE = 9;
export const WOLF_BITE_COOLDOWN = 1.15;
export const WOLF_HEALTH = 2;

export function packSizeForDay(day) {
  return Math.min(2 + day, 7);
}

export function clockLabel(hour) {
  const h = Math.floor(hour) % 24;
  const m = Math.floor((hour - Math.floor(hour)) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
