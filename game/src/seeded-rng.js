// Seeded randomness for Emberfall Haven. Every scatter, weather roll and
// particle burst draws from a seeded stream, so a screenshot staged with a
// seed renders the same haven every time and no run depends on the clock.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rngRange(rng, low, high) {
  return low + rng() * (high - low);
}

export function rngInt(rng, low, highInclusive) {
  return low + Math.floor(rng() * (highInclusive - low + 1));
}

export function rngPick(rng, list) {
  return list[Math.floor(rng() * list.length) % list.length];
}

export function seedFromQuery(search) {
  const params = new URLSearchParams(search);
  const raw = Number(params.get('seed'));
  return Number.isInteger(raw) && raw > 0 ? raw : 7;
}

export function shotFromQuery(search) {
  const params = new URLSearchParams(search);
  const name = params.get('shot');
  return name && name.length <= 32 ? name : null;
}
