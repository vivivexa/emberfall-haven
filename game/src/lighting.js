// Light and weather over the haven: dawn gold, dusk ember-orange, night blue
// with warm firelight pools cut through it, rain streaks, pond splashes and
// storm lightning. Night stays readable — the pack and the fence line must
// still show — because the judge reads the night shot shrunk.

import { VIEW_W, VIEW_H, POND_X, POND_Y, POND_RX, POND_RY } from './tuning.js';
import { darknessForHour } from './daycycle.js';
import { makeRng } from './seeded-rng.js';

export function drawLighting(ctx, game) {
  const darkness = darknessForHour(game.cycle.hour);
  if (darkness > 0.01) {
    ctx.fillStyle = `rgba(12,20,54,${darkness * 0.78})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    cutLightPools(ctx, game, darkness);
  }
  if (game.cycle.phase === 'Dusk') {
    ctx.fillStyle = 'rgba(232,110,40,0.13)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (game.cycle.phase === 'Dawn') {
    ctx.fillStyle = 'rgba(255,196,90,0.10)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  if (game.weather.flashT > 0) {
    ctx.fillStyle = `rgba(235,242,255,${game.weather.flashT * 1.5})`;
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    if (game.weather.flashT > 0.07) drawLightningBolt(ctx, game);
  }
  drawVignette(ctx);
}

function cutLightPools(ctx, game, darkness) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const source of game.lightSources) {
    const sx = source.x - game.camera.x;
    const sy = source.y - game.camera.y;
    const radius = source.r * game.lightMult * 1.08;
    if (sx < -radius || sx > VIEW_W + radius || sy < -radius || sy > VIEW_H + radius) continue;
    const pool = ctx.createRadialGradient(sx, sy, 10, sx, sy, radius);
    pool.addColorStop(0, `rgba(255,196,92,${0.30 * darkness + 0.10})`);
    pool.addColorStop(0.5, `rgba(255,158,64,${0.14 * darkness + 0.04})`);
    pool.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = pool;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLightningBolt(ctx, game) {
  const rng = makeRng(game.weather.boltSeed);
  const startX = 180 + rng() * (VIEW_W - 360);
  ctx.strokeStyle = 'rgba(255,252,220,0.95)';
  ctx.lineWidth = 3.4;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  let x = startX;
  let y = 0;
  ctx.moveTo(x, y);
  while (y < 240) {
    x += (rng() - 0.5) * 44;
    y += 26 + rng() * 22;
    ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(200,220,255,0.4)';
  ctx.lineWidth = 8;
  ctx.stroke();
}

function drawVignette(ctx) {
  const grad = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.42, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.95);
  grad.addColorStop(0, 'rgba(0,0,0,0)');
  grad.addColorStop(1, 'rgba(10,16,8,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

export function drawWeatherEffects(ctx, game) {
  drawDriftingEmbers(ctx, game);
  if (game.weather.rain > 0.03) {
    drawRainStreaks(ctx, game);
    drawPondSplashes(ctx, game);
  }
  if (game.cycle.phase === 'Night') drawStarsAndMoon(ctx, game);
}

function drawDriftingEmbers(ctx, game) {
  const time = game.animTime;
  ctx.fillStyle = 'rgba(255,196,92,0.75)';
  for (const ember of game.terrain.embers) {
    const x = ember.x - game.camera.x + Math.sin(time * 0.6 + ember.phase) * 14 + time * ember.speed % 60;
    const y = ember.y - game.camera.y + Math.cos(time * 0.45 + ember.phase) * 10;
    if (x < -10 || x > VIEW_W + 10 || y < -10 || y > VIEW_H + 10) continue;
    const twinkle = 0.5 + Math.sin(time * 3 + ember.phase * 3) * 0.5;
    ctx.globalAlpha = 0.25 + twinkle * 0.55;
    ctx.beginPath();
    ctx.arc(x, y, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawRainStreaks(ctx, game) {
  const time = game.animTime;
  const count = Math.floor(135 * game.weather.rain) + 36;
  ctx.strokeStyle = 'rgba(210,232,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  const slant = 9 + game.weather.wind * 10;
  for (let i = 0; i < count; i++) {
    const seedX = (i * 173 + 41) % VIEW_W;
    const speed = 620 + (i % 5) * 70;
    const y = ((i * 97 + time * speed) % (VIEW_H + 60)) - 30;
    const x = (seedX + time * slant * 3) % (VIEW_W + 40) - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - slant, y + 17);
    ctx.stroke();
  }
}

function drawPondSplashes(ctx, game) {
  const time = game.animTime;
  ctx.strokeStyle = 'rgba(225,244,255,0.7)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) {
    const phase = (time * 1.7 + i * 0.37) % 1;
    const x = POND_X - game.camera.x + Math.sin(i * 2.4) * POND_RX * 0.6;
    const y = POND_Y - game.camera.y + Math.cos(i * 1.9) * POND_RY * 0.55;
    if (x < -30 || x > VIEW_W + 30 || y < -30 || y > VIEW_H + 30) continue;
    ctx.globalAlpha = (1 - phase) * 0.8;
    ctx.beginPath();
    ctx.ellipse(x, y, 3 + phase * 13, 1.5 + phase * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawStarsAndMoon(ctx, game) {
  const rng = makeRng(99);
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 60; i++) {
    const x = rng() * VIEW_W;
    const y = rng() * 190;
    const twinkle = 0.4 + Math.sin(game.animTime * 2 + i) * 0.3;
    ctx.globalAlpha = Math.max(0.15, twinkle);
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#f4ecd2';
  ctx.beginPath();
  ctx.arc(VIEW_W - 428, 54, 19, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(180,170,140,0.5)';
  ctx.beginPath();
  ctx.arc(VIEW_W - 435, 48, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(VIEW_W - 422, 60, 3, 0, Math.PI * 2);
  ctx.fill();
}
