// Fire drawing shared by the campfire, torch posts and the survivor's torch:
// layered teardrop flames with a flicker, a warm glow pool and rising sparks
// handled by the particle system. Firelight is the haven's whole defense.

export function drawFlame(ctx, x, y, scale, time, phase) {
  const flicker = 1 + Math.sin(time * 11 + phase) * 0.12 + Math.sin(time * 23 + phase * 2) * 0.06;
  const h = 34 * scale * flicker;
  const w = 15 * scale;
  flameLayer(ctx, x, y, w, h, '#e85d1f');
  flameLayer(ctx, x, y, w * 0.68, h * 0.74, '#f5a623');
  flameLayer(ctx, x, y, w * 0.38, h * 0.46, '#ffe9a8');
}

function flameLayer(ctx, x, y, halfW, height, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - halfW, y);
  ctx.bezierCurveTo(x - halfW, y - height * 0.45, x - halfW * 0.25, y - height * 0.7, x, y - height);
  ctx.bezierCurveTo(x + halfW * 0.25, y - height * 0.7, x + halfW, y - height * 0.45, x + halfW, y);
  ctx.bezierCurveTo(x + halfW * 0.5, y + height * 0.1, x - halfW * 0.5, y + height * 0.1, x - halfW, y);
  ctx.fill();
}

export function drawGlowPool(ctx, x, y, radius, strength) {
  const glow = ctx.createRadialGradient(x, y, 8, x, y, radius);
  glow.addColorStop(0, `rgba(255,190,80,${0.20 * strength})`);
  glow.addColorStop(0.45, `rgba(255,150,50,${0.09 * strength})`);
  glow.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function drawSoftShadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = 'rgba(24,44,18,0.30)';
  ctx.beginPath();
  ctx.ellipse(x + rx * 0.22, y + ry * 0.35, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}
