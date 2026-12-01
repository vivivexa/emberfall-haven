// Terrain painter: layered grass, a dirt path, a sparkling pond, flower
// meadows and the built haven itself — stone-ring fire, fence ring, torch
// posts, tent and workbench — each with a soft shadow so the world has depth
// and everything built reads as built in a single glance.

import { VIEW_W, VIEW_H, CAMP_X, CAMP_Y, POND_X, POND_Y, POND_RX, POND_RY } from './tuning.js';
import { dirtPathPoints } from './terrain.js';
import { fenceSlotPosition, FENCE_SLOTS, GATE_SLOT } from './camp.js';
import { drawFlame, drawGlowPool, drawSoftShadow } from './flames.js';

export function drawGround(ctx, game) {
  const cam = game.camera;
  const grad = ctx.createLinearGradient(0, cam.y, 0, cam.y + VIEW_H);
  grad.addColorStop(0, '#74b356');
  grad.addColorStop(1, '#5c9a44');
  ctx.fillStyle = grad;
  ctx.fillRect(cam.x - 20, cam.y - 20, VIEW_W + 40, VIEW_H + 40);
  for (const patch of game.terrain.grassPatches) {
    if (!onScreen(cam, patch.x, patch.y, patch.r)) continue;
    ctx.fillStyle = patch.tone < 0.5 ? 'rgba(46,102,38,0.16)' : 'rgba(150,196,96,0.14)';
    ctx.beginPath();
    ctx.ellipse(patch.x, patch.y, patch.r, patch.r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawDirtPath(ctx, game);
  drawPond(ctx, game);
  drawMeadowsAndTufts(ctx, game);
}

function onScreen(cam, x, y, pad) {
  return x > cam.x - pad && x < cam.x + VIEW_W + pad && y > cam.y - pad && y < cam.y + VIEW_H + pad;
}

function drawDirtPath(ctx, game) {
  const pts = dirtPathPoints();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#b8935c';
  ctx.lineWidth = 58;
  pathStroke(ctx, pts);
  ctx.strokeStyle = '#cdb07c';
  ctx.lineWidth = 38;
  pathStroke(ctx, pts);
  ctx.fillStyle = 'rgba(120,92,52,0.5)';
  for (const stone of game.terrain.pathStones) {
    if (!onScreen(game.camera, stone.x, stone.y, 20)) continue;
    ctx.beginPath();
    ctx.arc(stone.x, stone.y, stone.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function pathStroke(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
  ctx.stroke();
}

function drawPond(ctx, game) {
  const cam = game.camera;
  if (!onScreen(cam, POND_X, POND_Y, POND_RX + 60)) return;
  const time = game.animTime;
  ctx.fillStyle = '#dcc78e';
  ctx.beginPath();
  ctx.ellipse(POND_X, POND_Y, POND_RX + 18, POND_RY + 14, 0, 0, Math.PI * 2);
  ctx.fill();
  const water = ctx.createRadialGradient(POND_X - 60, POND_Y - 40, 30, POND_X, POND_Y, POND_RX);
  water.addColorStop(0, '#7ecbe8');
  water.addColorStop(0.6, '#4aa3cf');
  water.addColorStop(1, '#2f7fb8');
  ctx.fillStyle = water;
  ctx.beginPath();
  ctx.ellipse(POND_X, POND_Y, POND_RX, POND_RY, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const sx = POND_X - 140 + i * 62 + Math.sin(time * 1.4 + i * 2.1) * 8;
    const sy = POND_Y - 46 + (i % 3) * 38;
    ctx.beginPath();
    ctx.arc(sx, sy, 12 + (i % 3) * 5, 0.25, 2.4);
    ctx.stroke();
  }
  drawLilyPad(ctx, POND_X - 120, POND_Y + 52);
  drawLilyPad(ctx, POND_X + 92, POND_Y - 58);
  drawLilyPad(ctx, POND_X + 30, POND_Y + 76);
  ctx.strokeStyle = '#3f7d3a';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (const reed of game.terrain.reeds) {
    ctx.beginPath();
    ctx.moveTo(reed.x, reed.y);
    ctx.quadraticCurveTo(reed.x + reed.lean * 10, reed.y - reed.size * 0.6, reed.x + reed.lean * 18, reed.y - reed.size);
    ctx.stroke();
  }
}

function drawLilyPad(ctx, x, y) {
  ctx.fillStyle = '#3e8f4f';
  ctx.beginPath();
  ctx.arc(x, y, 15, 0.5, Math.PI * 2 - 0.5);
  ctx.lineTo(x, y);
  ctx.fill();
  ctx.fillStyle = '#f2a7c3';
  ctx.beginPath();
  ctx.arc(x + 6, y - 5, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawMeadowsAndTufts(ctx, game) {
  const cam = game.camera;
  for (const meadow of game.terrain.flowerMeadows) {
    if (!onScreen(cam, meadow.x, meadow.y, 220)) continue;
    ctx.fillStyle = 'rgba(168,214,110,0.20)';
    ctx.beginPath();
    ctx.ellipse(meadow.x, meadow.y, 170, 86, 0, 0, Math.PI * 2);
    ctx.fill();
    for (const bloom of meadow.blooms) {
      ctx.fillStyle = bloom.hue < 0.4 ? '#f6d365' : bloom.hue < 0.7 ? '#f49ac1' : '#ffffff';
      ctx.beginPath();
      ctx.arc(bloom.x, bloom.y, bloom.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8893a';
      ctx.beginPath();
      ctx.arc(bloom.x, bloom.y, bloom.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(38,92,34,0.65)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const tuft of game.terrain.grassTufts) {
    if (!onScreen(cam, tuft.x, tuft.y, 20)) continue;
    for (let blade = -1; blade <= 1; blade++) {
      ctx.beginPath();
      ctx.moveTo(tuft.x + blade * 3, tuft.y);
      ctx.quadraticCurveTo(tuft.x + blade * 4 + tuft.lean * 4, tuft.y - tuft.size * 0.6, tuft.x + blade * 5 + tuft.lean * 8, tuft.y - tuft.size);
      ctx.stroke();
    }
  }
}

export function drawTree(ctx, tree, time) {
  const shake = tree.shakeT > 0 ? Math.sin(time * 46) * 3 * tree.shakeT : 0;
  const sway = Math.sin(time * 0.9 + tree.sway) * 1.6;
  drawSoftShadow(ctx, tree.x, tree.y + 6, 34 * tree.scale, 11 * tree.scale);
  if (tree.stump) {
    drawStump(ctx, tree);
    if (tree.fallT >= 0) drawFallenTree(ctx, tree);
    return;
  }
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(tree.x - 5 * tree.scale + shake, tree.y - 26 * tree.scale, 10 * tree.scale, 28 * tree.scale);
  if (tree.kind === 'pine') drawPineCanopy(ctx, tree, shake + sway);
  else drawOakCanopy(ctx, tree, shake + sway);
}

function drawPineCanopy(ctx, tree, offset) {
  const s = tree.scale;
  const layers = [
    { w: 62, y: -22, h: 52, color: '#2e6b34' },
    { w: 48, y: -58, h: 48, color: '#357a3c' },
    { w: 32, y: -92, h: 44, color: '#3f8c46' },
  ];
  for (const layer of layers) {
    ctx.fillStyle = layer.color;
    ctx.beginPath();
    ctx.moveTo(tree.x + offset, tree.y + (layer.y - layer.h) * s);
    ctx.lineTo(tree.x + layer.w * s + offset, tree.y + layer.y * s);
    ctx.lineTo(tree.x - layer.w * s + offset, tree.y + layer.y * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.beginPath();
  ctx.moveTo(tree.x + offset, tree.y - 136 * s);
  ctx.lineTo(tree.x + 14 * s + offset, tree.y - 92 * s);
  ctx.lineTo(tree.x - 4 * s + offset, tree.y - 92 * s);
  ctx.closePath();
  ctx.fill();
}

function drawOakCanopy(ctx, tree, offset) {
  const s = tree.scale;
  const blobs = [
    { dx: 0, dy: -78, r: 44, color: '#4c9440' },
    { dx: -34, dy: -58, r: 32, color: '#438539' },
    { dx: 34, dy: -58, r: 32, color: '#438539' },
    { dx: 0, dy: -100, r: 30, color: '#5aa64c' },
  ];
  for (const blob of blobs) {
    ctx.fillStyle = blob.color;
    ctx.beginPath();
    ctx.arc(tree.x + blob.dx * s + offset, tree.y + blob.dy * s, blob.r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.arc(tree.x - 14 * s + offset, tree.y - 96 * s, 16 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d94f3d';
  const apples = [[-20, -70], [16, -84], [26, -52], [-30, -48]];
  for (const [ax, ay] of apples) {
    ctx.beginPath();
    ctx.arc(tree.x + ax * s + offset, tree.y + ay * s, 4 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStump(ctx, tree) {
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.ellipse(tree.x, tree.y, 16 * tree.scale, 9 * tree.scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a06a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(tree.x, tree.y - 2, 9 * tree.scale, 5 * tree.scale, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawFallenTree(ctx, tree) {
  const s = tree.scale;
  const angle = -0.5 - tree.fallT * 0.9;
  ctx.save();
  ctx.translate(tree.x, tree.y);
  ctx.rotate(angle);
  ctx.fillStyle = '#7a4a2b';
  ctx.fillRect(-4 * s, -70 * s, 8 * s, 70 * s);
  ctx.fillStyle = tree.kind === 'pine' ? '#357a3c' : '#4c9440';
  ctx.beginPath();
  ctx.arc(0, -86 * s, 30 * s, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawRock(ctx, rock, time) {
  const shake = rock.shakeT > 0 ? Math.sin(time * 50) * 2 * rock.shakeT : 0;
  const s = rock.scale;
  drawSoftShadow(ctx, rock.x, rock.y + 8, 30 * s, 10 * s);
  ctx.fillStyle = rock.cracked ? '#7d838c' : '#98a0aa';
  ctx.beginPath();
  ctx.moveTo(rock.x - 28 * s + shake, rock.y + 8 * s);
  ctx.lineTo(rock.x - 14 * s + shake, rock.y - 20 * s);
  ctx.lineTo(rock.x + 8 * s + shake, rock.y - 28 * s);
  ctx.lineTo(rock.x + 28 * s + shake, rock.y - 6 * s);
  ctx.lineTo(rock.x + 20 * s + shake, rock.y + 10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(rock.x - 14 * s + shake, rock.y - 20 * s);
  ctx.lineTo(rock.x + 8 * s + shake, rock.y - 28 * s);
  ctx.lineTo(rock.x + 4 * s + shake, rock.y - 6 * s);
  ctx.closePath();
  ctx.fill();
  if (rock.cracked) {
    ctx.strokeStyle = '#4c525a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rock.x - 4 * s, rock.y - 24 * s);
    ctx.lineTo(rock.x + 4 * s, rock.y - 4 * s);
    ctx.lineTo(rock.x - 2 * s, rock.y + 8 * s);
    ctx.stroke();
  }
}

export function drawBush(ctx, bush, time) {
  const shake = bush.shakeT > 0 ? Math.sin(time * 44) * 2.4 * bush.shakeT : 0;
  const s = bush.scale;
  drawSoftShadow(ctx, bush.x, bush.y + 6, 26 * s, 9 * s);
  const blobs = [[0, -14, 24], [-20, -6, 17], [20, -6, 17]];
  for (const [dx, dy, r] of blobs) {
    ctx.fillStyle = '#2f6e35';
    ctx.beginPath();
    ctx.arc(bush.x + dx * s + shake, bush.y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.arc(bush.x - 8 * s + shake, bush.y - 22 * s, 10 * s, 0, Math.PI * 2);
  ctx.fill();
  if (bush.berries > 0) {
    ctx.fillStyle = '#e23b4e';
    const spots = [[-14, -16], [4, -24], [16, -10], [-4, -8], [10, -18]];
    for (const [dx, dy] of spots) {
      ctx.beginPath();
      ctx.arc(bush.x + dx * s + shake, bush.y + dy * s, 3.6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawCampfire(ctx, game) {
  const fire = game.camp.fire;
  const fx = fire ? fire.x : CAMP_X;
  const fy = fire ? fire.y : CAMP_Y;
  drawSoftShadow(ctx, fx, fy + 12, 40, 13);
  ctx.fillStyle = '#8d949e';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(fx + Math.cos(a) * 30, fy + Math.sin(a) * 15 + 4, 9, 6, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6e4525';
  ctx.save();
  ctx.translate(fx, fy + 4);
  ctx.rotate(0.5);
  ctx.fillRect(-24, -4, 48, 8);
  ctx.rotate(-1);
  ctx.fillRect(-24, -4, 48, 8);
  ctx.restore();
  if (fire && fire.lit) {
    drawGlowPool(ctx, fx, fy - 8, 150, 1);
    drawFlame(ctx, fx, fy + 2, 1.25, game.animTime, 1.3);
    drawFlame(ctx, fx - 13, fy + 4, 0.7, game.animTime, 3.1);
    drawFlame(ctx, fx + 13, fy + 4, 0.7, game.animTime, 5.2);
  } else {
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.ellipse(fx, fy + 2, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  drawLogSeat(ctx, fx - 64, fy + 30);
  drawLogSeat(ctx, fx + 64, fy + 30);
}

function drawLogSeat(ctx, x, y) {
  drawSoftShadow(ctx, x, y + 8, 26, 8);
  ctx.fillStyle = '#8a5a33';
  ctx.beginPath();
  ctx.ellipse(x, y, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9a06a';
  ctx.beginPath();
  ctx.ellipse(x - 24, y, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawFenceRing(ctx, game) {
  const camp = game.camp;
  for (let slot = 0; slot < FENCE_SLOTS; slot++) {
    if (!camp.fenceSlots[slot]) continue;
    drawFenceSegmentForSlot(ctx, slot);
  }
  drawGateSign(ctx, game);
}

export function drawFenceSegmentForSlot(ctx, slot) {
  const a = fenceSlotPosition(slot);
  const b = fenceSlotPosition((slot + 1) % FENCE_SLOTS);
  drawFenceSegment(ctx, a, b);
}

export function drawGateSignOnly(ctx, game) {
  drawGateSign(ctx, game);
}

function drawFenceSegment(ctx, a, b) {
  drawSoftShadow(ctx, (a.x + b.x) / 2, (a.y + b.y) / 2 + 12, 52, 10);
  ctx.strokeStyle = '#9a6a38';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y - 26);
  ctx.lineTo(b.x, b.y - 26);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(a.x, a.y - 12);
  ctx.lineTo(b.x, b.y - 12);
  ctx.stroke();
  drawFencePost(ctx, a.x, a.y);
  drawFencePost(ctx, b.x, b.y);
  const midX = (a.x + b.x) / 2;
  const midY = (a.y + b.y) / 2;
  drawFencePost(ctx, midX, midY);
}

function drawFencePost(ctx, x, y) {
  ctx.fillStyle = '#7a4f27';
  ctx.fillRect(x - 5, y - 38, 10, 40);
  ctx.fillStyle = '#a87c44';
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 38);
  ctx.lineTo(x, y - 47);
  ctx.lineTo(x + 7, y - 38);
  ctx.closePath();
  ctx.fill();
}

function drawGateSign(ctx, game) {
  const gate = fenceSlotPosition(GATE_SLOT);
  const built = game.camp.fenceSlots.some(Boolean);
  if (!built) return;
  ctx.fillStyle = '#7a4f27';
  ctx.fillRect(gate.x - 3, gate.y - 30, 6, 32);
  ctx.fillStyle = '#a87c44';
  ctx.fillRect(gate.x - 30, gate.y - 52, 60, 22);
  ctx.fillStyle = '#3a2a16';
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HAVEN', gate.x, gate.y - 37);
}

export function drawTorchPost(ctx, post, time) {
  drawSoftShadow(ctx, post.x, post.y + 6, 16, 6);
  ctx.fillStyle = '#6e4525';
  ctx.fillRect(post.x - 4, post.y - 52, 8, 54);
  ctx.fillRect(post.x - 14, post.y - 46, 28, 6);
  ctx.fillStyle = '#4a3421';
  ctx.beginPath();
  ctx.moveTo(post.x - 9, post.y - 52);
  ctx.lineTo(post.x + 9, post.y - 52);
  ctx.lineTo(post.x + 5, post.y - 40);
  ctx.lineTo(post.x - 5, post.y - 40);
  ctx.closePath();
  ctx.fill();
  if (post.lit) {
    drawGlowPool(ctx, post.x, post.y - 48, 84, 0.8);
    drawFlame(ctx, post.x, post.y - 50, 0.75, time, post.x * 0.01);
  }
}

export function drawTent(ctx, game) {
  if (!game.camp.tent) return;
  const x = CAMP_X - 150;
  const y = CAMP_Y - 40;
  drawSoftShadow(ctx, x, y + 22, 56, 14);
  ctx.fillStyle = '#c98f4e';
  ctx.beginPath();
  ctx.moveTo(x - 54, y + 22);
  ctx.lineTo(x, y - 48);
  ctx.lineTo(x + 54, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b57e3f';
  ctx.beginPath();
  ctx.moveTo(x, y - 48);
  ctx.lineTo(x + 54, y + 22);
  ctx.lineTo(x + 12, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a16';
  ctx.beginPath();
  ctx.moveTo(x - 13, y + 22);
  ctx.lineTo(x, y - 16);
  ctx.lineTo(x + 13, y + 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a4f27';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y - 48);
  ctx.lineTo(x, y - 58);
  ctx.stroke();
  ctx.fillStyle = '#e85d1f';
  ctx.beginPath();
  ctx.moveTo(x, y - 58);
  ctx.lineTo(x + 18, y - 52);
  ctx.lineTo(x, y - 46);
  ctx.closePath();
  ctx.fill();
}

export function drawWorkbench(ctx, game) {
  if (!game.camp.bench) return;
  const x = CAMP_X + 150;
  const y = CAMP_Y + 70;
  drawSoftShadow(ctx, x, y + 20, 50, 12);
  ctx.fillStyle = '#7a4f27';
  ctx.fillRect(x - 44, y + 8, 8, 18);
  ctx.fillRect(x + 36, y + 8, 8, 18);
  ctx.fillStyle = '#a87c44';
  ctx.fillRect(x - 50, y - 6, 100, 15);
  ctx.fillStyle = '#8a6535';
  ctx.fillRect(x - 50, y + 3, 100, 3);
  ctx.strokeStyle = '#5a3d1e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 8);
  ctx.lineTo(x - 6, y - 22);
  ctx.stroke();
  ctx.fillStyle = '#b9c2cc';
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 26);
  ctx.lineTo(x + 8, y - 20);
  ctx.lineTo(x + 2, y - 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d94f3d';
  ctx.beginPath();
  ctx.arc(x + 26, y - 10, 6, 0, Math.PI * 2);
  ctx.fill();
  drawCrate(ctx, x + 66, y + 12);
}

function drawCrate(ctx, x, y) {
  drawSoftShadow(ctx, x, y + 16, 24, 8);
  ctx.fillStyle = '#b5854a';
  ctx.fillRect(x - 20, y - 16, 40, 32);
  ctx.strokeStyle = '#7a4f27';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 20, y - 16, 40, 32);
  ctx.beginPath();
  ctx.moveTo(x - 20, y - 16);
  ctx.lineTo(x + 20, y + 16);
  ctx.moveTo(x + 20, y - 16);
  ctx.lineTo(x - 20, y + 16);
  ctx.stroke();
}
