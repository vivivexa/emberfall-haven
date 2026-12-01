// Haven weather: clear skies, rain and ember storms roll in by phase. Rain
// slows the survivor and rings the pond; a storm shrinks the firelight and
// makes the wolf pack bolder, so torch posts and fences earn their wood.

export function createWeather() {
  return { kind: 'Clear', rain: 0, wind: 0, lightningT: 0, flashT: 0, boltSeed: 1 };
}

export function rollWeatherForPhase(weather, rng, phase) {
  const roll = rng();
  if (phase === 'Dusk' || phase === 'Night') {
    weather.kind = roll < 0.5 ? 'Clear' : roll < 0.8 ? 'Rain' : 'Storm';
  } else {
    weather.kind = roll < 0.62 ? 'Clear' : roll < 0.9 ? 'Rain' : 'Storm';
  }
  weather.lightningT = 2 + rng() * 4;
  return weather.kind;
}

export function setWeatherKind(weather, kind) {
  weather.kind = kind;
  weather.rain = kind === 'Clear' ? 0 : kind === 'Rain' ? 0.55 : 1;
  weather.wind = kind === 'Storm' ? 1 : kind === 'Rain' ? 0.4 : 0.12;
}

export function updateWeather(weather, dt, rng) {
  const targetRain = weather.kind === 'Clear' ? 0 : weather.kind === 'Rain' ? 0.55 : 1;
  weather.rain += (targetRain - weather.rain) * Math.min(1, dt * 0.8);
  weather.wind = weather.kind === 'Storm' ? 1 : weather.kind === 'Rain' ? 0.4 : 0.12;
  if (weather.flashT > 0) weather.flashT = Math.max(0, weather.flashT - dt);
  if (weather.kind === 'Storm') {
    weather.lightningT -= dt;
    if (weather.lightningT <= 0) {
      weather.flashT = 0.16;
      weather.boltSeed = Math.floor(rng() * 100000) + 1;
      weather.lightningT = 2.4 + rng() * 4.5;
      return 'thunder';
    }
  }
  return null;
}

export function weatherSpeedMult(weather) {
  return 1 - weather.rain * 0.14;
}

export function weatherLightMult(weather) {
  return weather.kind === 'Storm' ? 0.68 : weather.kind === 'Rain' ? 0.85 : 1;
}

export function weatherWolfBoldness(weather) {
  return weather.kind === 'Storm' ? 1.35 : weather.kind === 'Rain' ? 1.12 : 1;
}

export function weatherLabel(weather) {
  if (weather.kind === 'Storm') return 'Ember storm';
  if (weather.kind === 'Rain') return 'Rain';
  return 'Clear';
}
