// The haven camp: a stone-ring campfire, a fence ring with a south gate,
// torch posts, a tent and a workbench. Built structures make the light the
// pack fears, block wolf lunges at the fence line and heal the survivor.

import { CAMP_X, CAMP_Y, FIRE_LIGHT, POST_LIGHT, TORCH_LIGHT } from './tuning.js';

export const FENCE_RING_RADIUS = 235;
export const FENCE_SLOTS = 14;
export const GATE_SLOT = 3;

export function createCamp() {
  return {
    fire: null,
    fenceSlots: new Array(FENCE_SLOTS).fill(false),
    posts: [],
    tent: false,
    bench: false,
    crates: 0,
  };
}

export function fenceSlotPosition(slot) {
  const angle = (slot / FENCE_SLOTS) * Math.PI * 2 + Math.PI / 2;
  return {
    x: CAMP_X + Math.cos(angle) * FENCE_RING_RADIUS,
    y: CAMP_Y + Math.sin(angle) * FENCE_RING_RADIUS * 0.78,
    angle,
  };
}

export function nextFenceSlot(camp) {
  for (let i = 0; i < FENCE_SLOTS; i++) {
    if (i === GATE_SLOT) continue;
    if (!camp.fenceSlots[i]) return i;
  }
  return -1;
}

export function fenceCount(camp) {
  return camp.fenceSlots.filter(Boolean).length;
}

export function fenceComplete(camp) {
  return nextFenceSlot(camp) === -1;
}

export function buildCampfire(camp) {
  camp.fire = { x: CAMP_X, y: CAMP_Y, lit: true, fuel: 100 };
  return camp.fire;
}

export function buildFenceSegment(camp) {
  const slot = nextFenceSlot(camp);
  if (slot === -1) return null;
  camp.fenceSlots[slot] = true;
  return fenceSlotPosition(slot);
}

export function buildTorchPost(camp) {
  const spots = [
    { x: CAMP_X - 170, y: CAMP_Y - 130 },
    { x: CAMP_X + 180, y: CAMP_Y - 110 },
    { x: CAMP_X - 190, y: CAMP_Y + 150 },
    { x: CAMP_X + 190, y: CAMP_Y + 160 },
  ];
  const spot = spots[camp.posts.length % spots.length];
  const post = { x: spot.x, y: spot.y, lit: true };
  camp.posts.push(post);
  return post;
}

export function campBlockers(camp) {
  const blockers = [];
  if (camp.fire) blockers.push({ x: camp.fire.x, y: camp.fire.y + 8, r: 30 });
  if (camp.tent) blockers.push({ x: CAMP_X - 150, y: CAMP_Y - 60, r: 42 });
  if (camp.bench) blockers.push({ x: CAMP_X + 150, y: CAMP_Y + 70, r: 36 });
  for (const post of camp.posts) blockers.push({ x: post.x, y: post.y, r: 12 });
  for (let slot = 0; slot < FENCE_SLOTS; slot++) {
    if (!camp.fenceSlots[slot]) continue;
    const pos = fenceSlotPosition(slot);
    blockers.push({ x: pos.x, y: pos.y, r: 26 });
  }
  return blockers;
}

export function lightSources(camp, survivor, survivorTorch) {
  const sources = [];
  if (camp.fire && camp.fire.lit) sources.push({ x: camp.fire.x, y: camp.fire.y - 10, r: FIRE_LIGHT, kind: 'fire' });
  for (const post of camp.posts) {
    if (post.lit) sources.push({ x: post.x, y: post.y - 26, r: POST_LIGHT, kind: 'post' });
  }
  if (survivorTorch) sources.push({ x: survivor.x, y: survivor.y - 18, r: TORCH_LIGHT, kind: 'torch' });
  return sources;
}

export function lightStrengthAt(sources, x, y, lightMult) {
  let best = 0;
  for (const source of sources) {
    const dist = Math.hypot(x - source.x, y - source.y);
    const strength = Math.max(0, 1 - dist / (source.r * lightMult));
    if (strength > best) best = strength;
  }
  return best;
}

export function survivorNearFire(camp, survivor) {
  if (!camp.fire) return false;
  return Math.hypot(survivor.x - camp.fire.x, survivor.y - camp.fire.y) < 190;
}

export function fenceBlocksLine(camp, x1, y1, x2, y2) {
  for (let slot = 0; slot < FENCE_SLOTS; slot++) {
    if (!camp.fenceSlots[slot]) continue;
    const pos = fenceSlotPosition(slot);
    if (segmentNearPoint(x1, y1, x2, y2, pos.x, pos.y, 30)) return true;
  }
  return false;
}

function segmentNearPoint(x1, y1, x2, y2, px, py, radius) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + dx * t;
  const cy = y1 + dy * t;
  return Math.hypot(px - cx, py - cy) < radius;
}

export function updateCampFire(camp, dt, pack) {
  if (!camp.fire) return;
  camp.fire.fuel = Math.max(0, camp.fire.fuel - dt * 0.22);
  if (camp.fire.fuel <= 0 && pack.wood > 0) {
    pack.wood -= 1;
    camp.fire.fuel = 55;
  }
  camp.fire.lit = camp.fire.fuel > 0;
}
