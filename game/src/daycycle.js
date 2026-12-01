// Day and night rhythm: dawn, day, dusk and night each change what is safe.
// Daylight is for gathering and building; dusk warns that the pack is coming;
// night is for holding the firelight. Surviving to dawn advances the day,
// regrows the forest and brings a larger pack the next night.

import { DAY_SECONDS, START_HOUR } from './tuning.js';

export function createDayCycle() {
  return { day: 1, hour: START_HOUR, phase: phaseForHour(START_HOUR), bannerT: 0 };
}

export function phaseForHour(hour) {
  if (hour >= 5 && hour < 7) return 'Dawn';
  if (hour >= 7 && hour < 17) return 'Day';
  if (hour >= 17 && hour < 19.5) return 'Dusk';
  return 'Night';
}

export function isNightPhase(phase) {
  return phase === 'Night';
}

export function darknessForHour(hour) {
  if (hour >= 7.5 && hour < 16.5) return 0;
  if (hour >= 16.5 && hour < 19.5) return (hour - 16.5) / 3 * 0.55;
  if (hour >= 19.5 || hour < 4.5) return 0.72;
  if (hour >= 4.5 && hour < 7.5) return 0.72 * (1 - (hour - 4.5) / 3);
  return 0;
}

export function updateDayCycle(cycle, dt, events) {
  const before = cycle.phase;
  cycle.hour += (dt / DAY_SECONDS) * 24;
  if (cycle.hour >= 24) cycle.hour -= 24;
  cycle.phase = phaseForHour(cycle.hour);
  if (cycle.phase !== before) {
    events.push({ type: 'phase', phase: cycle.phase, day: cycle.day });
    if (cycle.phase === 'Dawn') {
      cycle.day += 1;
      events.push({ type: 'newDay', day: cycle.day });
    }
  }
  if (cycle.bannerT > 0) cycle.bannerT = Math.max(0, cycle.bannerT - dt);
}

export function setCycleTo(cycle, day, hour) {
  cycle.day = day;
  cycle.hour = hour;
  cycle.phase = phaseForHour(hour);
}
