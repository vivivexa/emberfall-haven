// Haven HUD in the world's own art: bark-brown panels with ember borders,
// the EMBERFALL HAVEN name always on screen, health and hunger bars, a
// five-slot pack, the day clock, an objective line and a minimap that shows
// the pack closing in before it arrives. Crafting lists every trade plainly.

import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, CAMP_X, CAMP_Y, POND_X, POND_Y, POND_RX, POND_RY, clockLabel } from './tuning.js';
import { CRAFT_RECIPES, recipeCostLabel, recipeBlocker, objectiveForState } from './crafting.js';
import { weatherLabel } from './weather.js';
import { wolvesNearCount } from './wolfpack.js';
import { drawFlame } from './flames.js';

const BARK = 'rgba(38,28,18,0.90)';
const EMBER = '#e8a33d';
const CREAM = '#f7ead2';

export function drawHud(ctx, game) {
  drawTitleChip(ctx, game);
  drawVitals(ctx, game);
  drawDayChip(ctx, game);
  drawObjectiveAndMinimap(ctx, game);
  drawHotbar(ctx, game);
  drawPrompt(ctx, game);
  drawBanner(ctx, game);
  drawControlsHint(ctx);
  if (game.craftOpen) drawCraftPanel(ctx, game);
}

function panel(ctx, x, y, w, h, radius) {
  ctx.fillStyle = BARK;
  ctx.strokeStyle = EMBER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius || 10);
  ctx.fill();
  ctx.stroke();
}

function drawTitleChip(ctx, game) {
  panel(ctx, 16, 14, 252, 38, 9);
  drawFlame(ctx, 40, 44, 0.55, game.animTime, 2.2);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('EMBERFALL HAVEN', 56, 40);
}

function drawVitals(ctx, game) {
  const s = game.survivor;
  drawVitalBar(ctx, 16, 60, 'HEALTH', s.health, '#e23b4e', '#ff7a6b');
  drawVitalBar(ctx, 16, 92, 'HUNGER', s.hunger, '#e8893a', '#f5b04c');
  if (s.hunger < 32) {
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Hungry! Press Q to eat', 16, 138);
  }
  if (s.health < 30) {
    ctx.fillStyle = '#ff8a7a';
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Hurt — rest by the fire', 16, 156);
  }
}

function drawVitalBar(ctx, x, y, label, value, dark, light) {
  panel(ctx, x, y, 252, 26, 7);
  const fillW = Math.max(0, Math.min(1, value / 100)) * 128;
  const grad = ctx.createLinearGradient(x + 78, y, x + 206, y);
  grad.addColorStop(0, dark);
  grad.addColorStop(1, light);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(x + 78, y + 5, fillW, 16, 5);
  ctx.fill();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 12px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 10, y + 17);
  ctx.textAlign = 'right';
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(30,20,8,0.9)';
  ctx.strokeText(String(Math.round(value)), x + 242, y + 17);
  ctx.fillText(String(Math.round(value)), x + 242, y + 17);
}

function drawDayChip(ctx, game) {
  const x = VIEW_W / 2 - 118;
  panel(ctx, x, 14, 236, 56, 10);
  drawPhaseIcon(ctx, x + 30, 42, game.cycle.phase);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`DAY ${game.cycle.day}`, x + 56, 40);
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillStyle = '#e8d9b8';
  ctx.fillText(`${game.cycle.phase} · ${clockLabel(game.cycle.hour)} · ${weatherLabel(game.weather)}`, x + 56, 59);
  ctx.strokeStyle = 'rgba(247,234,210,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 30, 42, 15, Math.PI, Math.PI * 2);
  ctx.stroke();
}

function drawPhaseIcon(ctx, x, y, phase) {
  if (phase === 'Night') {
    ctx.fillStyle = '#f4ecd2';
    ctx.beginPath();
    ctx.arc(x, y - 4, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#26201a';
    ctx.beginPath();
    ctx.arc(x + 5, y - 7, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = phase === 'Dusk' ? '#f08a3c' : '#ffd166';
    ctx.beginPath();
    ctx.arc(x, y - 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 12, y - 2 + Math.sin(a) * 12);
      ctx.lineTo(x + Math.cos(a) * 16, y - 2 + Math.sin(a) * 16);
      ctx.stroke();
    }
  }
}

function drawObjectiveAndMinimap(ctx, game) {
  const objective = objectiveForState(game);
  panel(ctx, VIEW_W - 356, 14, 340, 52, 10);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 14.5px Verdana, sans-serif';
  ctx.textAlign = 'center';
  wrapText(ctx, objective, VIEW_W - 186, 36, 318, 17, 2);
  drawMinimap(ctx, game);
}

function drawMinimap(ctx, game) {
  const x = VIEW_W - 196;
  const y = 76;
  const w = 180;
  const h = 112;
  panel(ctx, x, y, w, h, 9);
  const sx = (wx) => x + 8 + (wx / WORLD_W) * (w - 16);
  const sy = (wy) => y + 8 + (wy / WORLD_H) * (h - 30);
  ctx.fillStyle = '#3d6b34';
  ctx.beginPath();
  ctx.roundRect(x + 6, y + 6, w - 12, h - 26, 6);
  ctx.fill();
  ctx.fillStyle = '#4aa3cf';
  ctx.beginPath();
  ctx.ellipse(sx(POND_X), sy(POND_Y), (POND_RX / WORLD_W) * (w - 16), (POND_RY / WORLD_H) * (h - 30), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(30,70,30,0.8)';
  game.terrain.trees.forEach((tree, i) => {
    if (i % 3 !== 0) return;
    ctx.beginPath();
    ctx.arc(sx(tree.x), sy(tree.y), 1.7, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = '#ffb020';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(sx(CAMP_X), sy(CAMP_Y), 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ff8c42';
  ctx.beginPath();
  ctx.arc(sx(CAMP_X), sy(CAMP_Y), 3, 0, Math.PI * 2);
  ctx.fill();
  for (const wolf of game.packWolves.wolves) {
    ctx.fillStyle = '#ff4d4d';
    ctx.beginPath();
    ctx.arc(sx(wolf.x), sy(wolf.y), 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx(game.survivor.x), sy(game.survivor.y), 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2e2013';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 11px Verdana, sans-serif';
  ctx.textAlign = 'center';
  const near = wolvesNearCount(game.packWolves, game.survivor.x, game.survivor.y, 520);
  const label = near > 0 ? `Wolves near: ${near}` : 'Haven map';
  ctx.fillStyle = near > 0 ? '#ff9d8a' : CREAM;
  ctx.fillText(label, x + w / 2, y + h - 7);
}

function drawHotbar(ctx, game) {
  const pack = game.pack;
  const slots = [
    { name: game.survivor.axeTier >= 2 ? 'Stone axe' : 'Axe', detail: 'Space swing', count: null, icon: 'axe' },
    { name: 'Wood', detail: String(pack.wood), count: pack.wood, icon: 'wood' },
    { name: 'Stone', detail: String(pack.stone), count: pack.stone, icon: 'stone' },
    { name: 'Berries', detail: `${pack.berries} · Q eat`, count: pack.berries, icon: 'berry' },
    { name: 'Torch', detail: game.survivorTorch ? `${pack.torches} lit` : String(pack.torches), count: pack.torches, icon: 'torch' },
    { name: 'Stew', detail: `${pack.stews} · Q eat`, count: pack.stews, icon: 'stew' },
  ];
  const slotW = 112;
  const totalW = slots.length * slotW + (slots.length - 1) * 8;
  const startX = VIEW_W / 2 - totalW / 2;
  const y = VIEW_H - 72;
  slots.forEach((slot, i) => {
    const x = startX + i * (slotW + 8);
    panel(ctx, x, y, slotW, 58, 9);
    drawSlotIcon(ctx, slot.icon, x + 19, y + 30, game);
    ctx.fillStyle = CREAM;
    ctx.font = 'bold 12.5px Verdana, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(slot.name, x + 37, y + 27);
    ctx.font = '11.5px Verdana, sans-serif';
    ctx.fillStyle = '#e8d9b8';
    ctx.fillText(slot.detail, x + 37, y + 45);
  });
}

function drawSlotIcon(ctx, icon, x, y, game) {
  if (icon === 'axe') {
    ctx.strokeStyle = '#a87c44';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 7, y + 11);
    ctx.lineTo(x + 7, y - 9);
    ctx.stroke();
    ctx.fillStyle = game.survivor.axeTier >= 2 ? '#c7d2dc' : '#9aa5b1';
    ctx.beginPath();
    ctx.moveTo(x + 4, y - 13);
    ctx.quadraticCurveTo(x + 16, y - 10, x + 13, y - 1);
    ctx.quadraticCurveTo(x + 7, y - 3, x + 5, y - 5);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'wood') {
    ctx.fillStyle = '#a87c44';
    ctx.fillRect(x - 11, y - 4, 22, 9);
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath();
    ctx.ellipse(x - 11, y, 4, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'stone') {
    ctx.fillStyle = '#98a0aa';
    ctx.beginPath();
    ctx.moveTo(x - 11, y + 8);
    ctx.lineTo(x - 4, y - 8);
    ctx.lineTo(x + 7, y - 10);
    ctx.lineTo(x + 12, y + 4);
    ctx.lineTo(x + 6, y + 9);
    ctx.closePath();
    ctx.fill();
  } else if (icon === 'berry') {
    ctx.fillStyle = '#e23b4e';
    for (const [dx, dy] of [[-6, 2], [3, -4], [7, 4], [-1, 7]]) {
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#3f8c46';
    ctx.beginPath();
    ctx.ellipse(x + 2, y - 10, 7, 3.4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (icon === 'torch') {
    ctx.strokeStyle = '#6e4525';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 12);
    ctx.lineTo(x + 2, y - 6);
    ctx.stroke();
    drawFlame(ctx, x + 2, y - 7, 0.42, game.animTime, 4.4);
  } else if (icon === 'stew') {
    ctx.fillStyle = '#8a5a33';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 13, 8, 0, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#e8893a';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 12, 4.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e23b4e';
    ctx.beginPath();
    ctx.arc(x - 4, y + 1, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPrompt(ctx, game) {
  if (!game.prompt) return;
  ctx.font = 'bold 15px Verdana, sans-serif';
  const w = ctx.measureText(game.prompt).width + 34;
  const x = VIEW_W / 2 - w / 2;
  panel(ctx, x, VIEW_H - 116, w, 32, 9);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'center';
  ctx.fillText(game.prompt, VIEW_W / 2, VIEW_H - 95);
}

function drawBanner(ctx, game) {
  if (!game.banner || game.bannerT <= 0) return;
  ctx.font = 'bold 19px Verdana, sans-serif';
  const w = Math.min(760, ctx.measureText(game.banner).width + 52);
  const x = VIEW_W / 2 - w / 2;
  panel(ctx, x, 82, w, 40, 11);
  ctx.fillStyle = '#ffd166';
  ctx.textAlign = 'center';
  ctx.fillText(game.banner, VIEW_W / 2, 108);
}

function drawControlsHint(ctx) {
  ctx.fillStyle = 'rgba(247,234,210,0.85)';
  ctx.font = '12.5px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD move · E gather · Space swing · C craft · Q eat', 16, VIEW_H - 16);
}

function drawCraftPanel(ctx, game) {
  const x = VIEW_W - 372;
  const y = 196;
  const w = 356;
  const rowH = 42;
  const h = 64 + CRAFT_RECIPES.length * rowH + 34;
  panel(ctx, x, y, w, h, 12);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CRAFT — press 1-8', x + 18, y + 32);
  ctx.font = '12.5px Verdana, sans-serif';
  ctx.fillStyle = '#e8d9b8';
  ctx.fillText('C to close · built things answer the pack', x + 18, y + 52);
  CRAFT_RECIPES.forEach((recipe, i) => {
    const ry = y + 64 + i * rowH;
    const blocker = recipeBlocker(game, recipe);
    const affordable = blocker === null;
    if (game.lastCraftId === recipe.id && game.lastCraftT > 0) {
      ctx.fillStyle = 'rgba(232,163,61,0.22)';
      ctx.beginPath();
      ctx.roundRect(x + 10, ry + 2, w - 20, rowH - 4, 8);
      ctx.fill();
    }
    ctx.fillStyle = affordable ? CREAM : '#b8a888';
    ctx.font = 'bold 15px Verdana, sans-serif';
    ctx.fillText(`${recipe.key}. ${recipe.name}`, x + 18, ry + 22);
    ctx.font = '12px Verdana, sans-serif';
    ctx.fillStyle = affordable ? '#cfe8b8' : '#9a8c72';
    ctx.fillText(recipe.effect, x + 18, ry + 39);
    ctx.textAlign = 'right';
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillStyle = affordable ? '#ffd166' : '#9a8c72';
    ctx.fillText(blocker && blocker !== 'Need more' ? blocker : recipeCostLabel(recipe), x + w - 16, ry + 22);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = CREAM;
  ctx.font = '13px Verdana, sans-serif';
  ctx.fillText(`You carry: ${game.pack.wood} wood · ${game.pack.stone} stone · ${game.pack.berries} berries`, x + 18, y + h - 14);
}

export function drawTitleScreen(ctx, game) {
  ctx.fillStyle = 'rgba(14,22,12,0.42)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const grad = ctx.createLinearGradient(0, VIEW_H * 0.45, 0, VIEW_H);
  grad.addColorStop(0, 'rgba(14,22,12,0)');
  grad.addColorStop(1, 'rgba(14,22,12,0.82)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  drawFlame(ctx, VIEW_W / 2, 168, 1.5, game.animTime, 1.1);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 64px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBERFALL HAVEN', VIEW_W / 2, 238);
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('Gather by day. Build the haven. Hold the fire against the pack.', VIEW_W / 2, 276);
  ctx.font = '16px Verdana, sans-serif';
  ctx.fillStyle = CREAM;
  ctx.fillText('Chop wood, mine stone and pick berries — then craft fire, fences and torch posts', VIEW_W / 2, 318);
  ctx.fillText('before the wolf pack circles in at night. Survive to Day 4 to win the haven.', VIEW_W / 2, 342);
  panel(ctx, VIEW_W / 2 - 150, 392, 300, 58, 12);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 24px Verdana, sans-serif';
  ctx.fillText('START — click or Enter', VIEW_W / 2, 429);
  ctx.font = '14.5px Verdana, sans-serif';
  ctx.fillStyle = '#e8d9b8';
  ctx.fillText('WASD / arrows move · Shift sprint · E gather · Space swing axe', VIEW_W / 2, 492);
  ctx.fillText('C craft · 1-8 build · Q eat berries or stew · R restart', VIEW_W / 2, 516);
}

export function drawGameOver(ctx, game, won) {
  ctx.fillStyle = 'rgba(14,16,22,0.66)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 48px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(won ? 'THE HAVEN HOLDS!' : 'THE HAVEN FALLS', VIEW_W / 2, 250);
  ctx.font = '20px Verdana, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(won ? 'Four dawns survived — the pack keeps its distance now.' : `The pack took the firelight on Day ${game.cycle.day}.`, VIEW_W / 2, 292);
  ctx.font = '17px Verdana, sans-serif';
  ctx.fillStyle = CREAM;
  ctx.fillText(`Days survived: ${game.cycle.day} · Trees felled: ${game.stats.chopped} · Things crafted: ${game.stats.crafted} · Wolves driven off: ${game.stats.drivenOff}`, VIEW_W / 2, 340);
  panel(ctx, VIEW_W / 2 - 170, 392, 340, 56, 12);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 22px Verdana, sans-serif';
  ctx.fillText('PLAY AGAIN — R or click', VIEW_W / 2, 428);
}

function wrapText(ctx, text, centerX, topY, maxWidth, lineHeight, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((textLine, i) => {
    ctx.fillText(textLine, centerX, topY + i * lineHeight);
  });
}
