// Actor painter: the survivor and the wolf pack, drawn large enough to read
// at thumbnail size. The survivor's axe swing, wood chips and torch flame
// sell the action; wolves show ears, snouts, trotting legs and amber eyes
// so the threat reads as wolves, never as blobs in the dark.

import { drawFlame, drawGlowPool, drawSoftShadow } from './flames.js';
import { SWING_SECONDS } from './tuning.js';

export function drawSurvivor(ctx, game) {
  const s = game.survivor;
  const time = game.animTime;
  const bob = s.moving ? Math.abs(Math.sin(s.walkPhase)) * 3.4 : Math.sin(time * 2.2) * 1.1;
  drawSoftShadow(ctx, s.x, s.y + 24, 24, 9);
  if (game.survivorTorch) drawGlowPool(ctx, s.x, s.y - 16, 110, 0.9);
  ctx.save();
  ctx.translate(s.x, s.y - bob);
  ctx.scale(s.facing, 1);
  drawSurvivorLegs(ctx, s);
  drawSurvivorBody(ctx, s, time);
  drawSurvivorAxeArm(ctx, s, time);
  if (game.survivorTorch) drawSurvivorTorch(ctx, time);
  drawSurvivorHead(ctx, s);
  ctx.restore();
  if (s.hurtT > 0) {
    ctx.strokeStyle = `rgba(255,70,60,${s.hurtT * 1.6})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s.x, s.y - 18, 34, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawSurvivorLegs(ctx, s) {
  const step = s.moving ? Math.sin(s.walkPhase) * 9 : 0;
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(-13 + step * 0.6, 8, 9, 16);
  ctx.fillRect(4 - step * 0.6, 8, 9, 16);
  ctx.fillStyle = '#2e2013';
  ctx.fillRect(-15 + step * 0.6, 21, 12, 5);
  ctx.fillRect(3 - step * 0.6, 21, 12, 5);
}

function drawSurvivorBody(ctx, s, time) {
  const sway = Math.sin(time * 2.2) * 1.2;
  ctx.fillStyle = '#c95f2e';
  ctx.beginPath();
  ctx.moveTo(-17, 12);
  ctx.quadraticCurveTo(-20, -18, -10, -30);
  ctx.lineTo(12, -30);
  ctx.quadraticCurveTo(20, -16, 17, 12);
  ctx.quadraticCurveTo(0, 17, -17, 12);
  ctx.fill();
  ctx.fillStyle = '#a84c22';
  ctx.beginPath();
  ctx.moveTo(4, -30);
  ctx.lineTo(12, -30);
  ctx.quadraticCurveTo(20, -16, 17, 12);
  ctx.quadraticCurveTo(10, 15, 4, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3d1e';
  ctx.fillRect(-15, -6, 31, 6);
  ctx.fillStyle = '#e8a33d';
  ctx.fillRect(-3, -6, 7, 6);
  ctx.fillStyle = '#7a5a2e';
  ctx.fillRect(-24 + sway * 0.3, -26, 11, 22);
  ctx.fillStyle = '#96733c';
  ctx.fillRect(-24 + sway * 0.3, -26, 11, 6);
  ctx.strokeStyle = '#e8c88a';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-13, -14);
  ctx.lineTo(13, -14);
  ctx.stroke();
}

function drawSurvivorHead(ctx, s) {
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath();
  ctx.arc(2, -40, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e6b6b';
  ctx.beginPath();
  ctx.arc(2, -42, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.quadraticCurveTo(17, -30, 10, -30);
  ctx.lineTo(-8, -30);
  ctx.quadraticCurveTo(-14, -32, -13, -42);
  ctx.fill();
  ctx.fillStyle = '#2e2013';
  ctx.beginPath();
  ctx.arc(8, -39, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b57a4a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(7, -34, 3.4, 0.2, 1.7);
  ctx.stroke();
  ctx.fillStyle = '#f5a623';
  ctx.beginPath();
  ctx.arc(-6, -52, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawSurvivorAxeArm(ctx, s, time) {
  let axeAngle = 0.55 + Math.sin(time * 2.2) * 0.08;
  let swinging = false;
  if (s.swingT >= 0) {
    const progress = Math.min(1, s.swingT / SWING_SECONDS);
    axeAngle = -1.85 + progress * 2.9;
    swinging = true;
  }
  const shoulderX = 12;
  const shoulderY = -22;
  const handX = shoulderX + Math.cos(axeAngle) * 20;
  const handY = shoulderY + Math.sin(axeAngle) * 20;
  if (swinging) {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(shoulderX, shoulderY, 38, axeAngle - 0.85, axeAngle + 0.15);
    ctx.stroke();
  }
  ctx.strokeStyle = '#c95f2e';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(axeAngle + 0.5);
  ctx.strokeStyle = '#7a4a2b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, 10);
  ctx.lineTo(16, -14);
  ctx.stroke();
  ctx.fillStyle = s.axeTier >= 2 ? '#c7d2dc' : '#9aa5b1';
  ctx.beginPath();
  ctx.moveTo(12, -20);
  ctx.quadraticCurveTo(30, -16, 28, -4);
  ctx.quadraticCurveTo(20, -6, 14, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.moveTo(16, -18);
  ctx.quadraticCurveTo(26, -15, 25, -8);
  ctx.lineTo(19, -10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSurvivorTorch(ctx, time) {
  ctx.strokeStyle = '#c95f2e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-12, -20);
  ctx.lineTo(-24, -8);
  ctx.stroke();
  ctx.strokeStyle = '#6e4525';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-24, -6);
  ctx.lineTo(-28, -22);
  ctx.stroke();
  drawFlame(ctx, -28, -24, 0.62, time, 7.7);
}

export function drawWolf(ctx, wolf, game) {
  const time = game.animTime;
  const trot = Math.sin(wolf.trotPhase) * 5;
  const lungeLean = wolf.state === 'lunge' ? 0.16 : 0;
  drawSoftShadow(ctx, wolf.x, wolf.y + 16, 36, 11);
  ctx.save();
  ctx.translate(wolf.x, wolf.y);
  ctx.scale(wolf.facing, 1);
  ctx.rotate(lungeLean * wolf.facing);
  drawWolfLegs(ctx, trot, wolf);
  drawWolfBody(ctx, wolf);
  drawWolfHead(ctx, wolf, time, game);
  ctx.restore();
  if (wolf.hurtT > 0) {
    ctx.fillStyle = `rgba(255,255,255,${wolf.hurtT * 1.1})`;
    ctx.beginPath();
    ctx.ellipse(wolf.x, wolf.y - 8, 42, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWolfLegs(ctx, trot, wolf) {
  ctx.strokeStyle = '#3d4654';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const legs = [
    { x: -22, phase: 0 }, { x: -12, phase: Math.PI },
    { x: 18, phase: Math.PI }, { x: 28, phase: 0 },
  ];
  for (const leg of legs) {
    const swing = Math.sin(wolf.trotPhase + leg.phase) * 6;
    ctx.beginPath();
    ctx.moveTo(leg.x, 4);
    ctx.lineTo(leg.x + swing, 20);
    ctx.stroke();
  }
}

function drawWolfBody(ctx, wolf) {
  const fleeing = wolf.fleeT > 0;
  ctx.strokeStyle = '#46505e';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-34, -8);
  ctx.quadraticCurveTo(-52, fleeing ? 2 : -16, -56, fleeing ? 10 : -6);
  ctx.stroke();
  ctx.fillStyle = '#556273';
  ctx.beginPath();
  ctx.ellipse(0, -8, 38, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#68788c';
  ctx.beginPath();
  ctx.ellipse(2, -14, 30, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#39424f';
  ctx.beginPath();
  ctx.moveTo(-16, -24);
  ctx.lineTo(-6, -30);
  ctx.lineTo(2, -23);
  ctx.lineTo(12, -29);
  ctx.lineTo(20, -22);
  ctx.lineTo(6, -18);
  ctx.lineTo(-8, -18);
  ctx.closePath();
  ctx.fill();
}

function drawWolfHead(ctx, wolf, time, game) {
  const snarling = wolf.state === 'lunge' || wolf.state === 'snarl';
  ctx.fillStyle = '#556273';
  ctx.beginPath();
  ctx.ellipse(38, -16, 17, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#68788c';
  ctx.beginPath();
  ctx.moveTo(48, -14);
  ctx.lineTo(66, -9);
  ctx.lineTo(48, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b323d';
  ctx.beginPath();
  ctx.arc(65, -10, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#46505e';
  ctx.beginPath();
  ctx.moveTo(28, -26);
  ctx.lineTo(32, -38);
  ctx.lineTo(39, -27);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(40, -27);
  ctx.lineTo(46, -38);
  ctx.lineTo(51, -26);
  ctx.closePath();
  ctx.fill();
  if (snarling) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(52, -6);
    ctx.lineTo(55, -1);
    ctx.lineTo(58, -6);
    ctx.lineTo(61, -1);
    ctx.lineTo(63, -6);
    ctx.closePath();
    ctx.fill();
  }
  const nightGlow = game.cycle.phase === 'Night' || game.cycle.phase === 'Dusk';
  if (nightGlow) {
    ctx.fillStyle = 'rgba(255,176,32,0.35)';
    ctx.beginPath();
    ctx.arc(44, -18, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffb020';
  ctx.beginPath();
  ctx.arc(44, -18, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1408';
  ctx.beginPath();
  ctx.arc(45, -18, 1.5, 0, Math.PI * 2);
  ctx.fill();
  void time;
}

export function drawParticles(ctx, game) {
  for (const bit of game.fx.bits) {
    const fade = 1 - bit.age / bit.life;
    if (bit.kind === 'chip') {
      ctx.fillStyle = `rgba(196,138,74,${fade})`;
      ctx.save();
      ctx.translate(bit.x, bit.y);
      ctx.rotate(bit.spin + bit.age * 9);
      ctx.fillRect(-bit.size, -bit.size * 0.4, bit.size * 2, bit.size * 0.8);
      ctx.restore();
    } else if (bit.kind === 'stonechip') {
      ctx.fillStyle = `rgba(168,176,186,${fade})`;
      ctx.beginPath();
      ctx.arc(bit.x, bit.y, bit.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (bit.kind === 'berry') {
      ctx.fillStyle = `rgba(226,59,78,${fade})`;
      ctx.beginPath();
      ctx.arc(bit.x, bit.y, bit.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (bit.kind === 'spark') {
      ctx.fillStyle = `rgba(255,${170 + Math.floor(fade * 60)},60,${fade})`;
      ctx.beginPath();
      ctx.arc(bit.x, bit.y, bit.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (bit.kind === 'puff') {
      ctx.fillStyle = `rgba(230,220,190,${fade * 0.5})`;
      ctx.beginPath();
      ctx.arc(bit.x, bit.y, bit.size * (1 + bit.age * 1.6), 0, Math.PI * 2);
      ctx.fill();
    } else if (bit.kind === 'splash') {
      ctx.strokeStyle = `rgba(220,240,255,${fade * 0.8})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(bit.x, bit.y, 3 + bit.age * 22, 1.5 + bit.age * 8, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (bit.kind === 'hit') {
      ctx.strokeStyle = `rgba(255,240,180,${fade})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bit.x, bit.y, bit.size * (0.5 + bit.age * 2), 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}

export function drawFloaters(ctx, game) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 21px Verdana, sans-serif';
  for (const floater of game.fx.floaters) {
    const fade = floater.age < 0.12 ? floater.age / 0.12 : Math.max(0, 1 - (floater.age - 0.9) / 0.6);
    const color = floater.tone === 'gain' ? '#ffe066' : floater.tone === 'food' ? '#ff9db0' : floater.tone === 'build' ? '#a8e063' : floater.tone === 'hurt' ? '#ff6b5e' : '#ffffff';
    ctx.globalAlpha = Math.min(1, fade + 0.25);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(30,20,8,0.85)';
    ctx.strokeText(floater.text, floater.x, floater.y);
    ctx.fillStyle = color;
    ctx.fillText(floater.text, floater.x, floater.y);
    ctx.globalAlpha = 1;
  }
}
