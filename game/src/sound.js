// Synthesized sound: every chop, pickup, craft chime, wolf snarl and thunder
// clap is made with WebAudio at runtime. No audio files ship with the game,
// and sound only starts after the first click or key press, as browsers ask.

export function createSound() {
  return { ctx: null, master: null, enabled: false };
}

export function startAudioOnGesture(sound) {
  if (sound.ctx) {
    if (sound.ctx.state === 'suspended') sound.ctx.resume();
    return;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  sound.ctx = new AudioCtor();
  sound.master = sound.ctx.createGain();
  sound.master.gain.value = 0.32;
  sound.master.connect(sound.ctx.destination);
  sound.enabled = true;
}

function tone(sound, freqFrom, freqTo, seconds, type, volume) {
  if (!sound.enabled) return;
  const t = sound.ctx.currentTime;
  const osc = sound.ctx.createOscillator();
  const gain = sound.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), t + seconds);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  osc.connect(gain);
  gain.connect(sound.master);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

function noiseBurst(sound, seconds, volume, lowpassHz) {
  if (!sound.enabled) return;
  const t = sound.ctx.currentTime;
  const length = Math.floor(sound.ctx.sampleRate * seconds);
  const buffer = sound.ctx.createBuffer(1, length, sound.ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 1234567;
  for (let i = 0; i < length; i++) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    data[i] = (seed / 2147483648) * 2 - 1;
  }
  const source = sound.ctx.createBufferSource();
  source.buffer = buffer;
  const filter = sound.ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpassHz;
  const gain = sound.ctx.createGain();
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(sound.master);
  source.start(t);
}

export function playCue(sound, cue) {
  if (!sound.enabled || !cue) return;
  if (cue === 'chop') { noiseBurst(sound, 0.09, 0.5, 900); tone(sound, 150, 70, 0.1, 'triangle', 0.4); }
  else if (cue === 'fell') { noiseBurst(sound, 0.35, 0.6, 600); tone(sound, 110, 45, 0.4, 'triangle', 0.5); }
  else if (cue === 'mine') { tone(sound, 620, 300, 0.08, 'square', 0.18); noiseBurst(sound, 0.06, 0.3, 2400); }
  else if (cue === 'crack') { noiseBurst(sound, 0.22, 0.55, 1200); tone(sound, 220, 90, 0.22, 'triangle', 0.4); }
  else if (cue === 'pick') { tone(sound, 520, 880, 0.14, 'sine', 0.35); }
  else if (cue === 'craft') { tone(sound, 440, 660, 0.16, 'sine', 0.35); tone(sound, 660, 990, 0.2, 'sine', 0.25); }
  else if (cue === 'eat') { tone(sound, 300, 520, 0.16, 'sine', 0.35); }
  else if (cue === 'bite') { noiseBurst(sound, 0.16, 0.6, 700); tone(sound, 180, 60, 0.18, 'sawtooth', 0.3); }
  else if (cue === 'snarl') { tone(sound, 95, 65, 0.3, 'sawtooth', 0.32); }
  else if (cue === 'thunder') { noiseBurst(sound, 0.9, 0.7, 320); }
  else if (cue === 'dawn') { tone(sound, 392, 392, 0.2, 'sine', 0.3); tone(sound, 523, 523, 0.3, 'sine', 0.3); }
  else if (cue === 'dusk') { tone(sound, 330, 262, 0.35, 'sine', 0.3); }
}
