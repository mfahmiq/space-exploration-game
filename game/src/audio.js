// Veil Survey — all sound is synthesised here with the Web Audio API: no audio
// files, no network. A scan ping, a discovery chime, a soft thrust hum while
// the engines burn, a dock clunk and a low-fuel alarm. Sound starts only after
// the player's first gesture (browsers require it) and M mutes it.

export function createAudio() {
  return {
    ctx: null,
    master: null,
    muted: false,
    hum: null,
    humGain: null,
  };
}

function ensureContext(audio) {
  if (audio.ctx) return true;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    audio.ctx = new Ctx();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0.5;
    audio.master.connect(audio.ctx.destination);
    return true;
  } catch {
    return false;
  }
}

/** Call from any user gesture: unlocks the audio context. */
export function unlockAudio(audio) {
  if (ensureContext(audio) && audio.ctx.state === 'suspended') audio.ctx.resume();
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master) audio.master.gain.value = audio.muted ? 0 : 0.5;
  return audio.muted;
}

function tone(audio, freq, seconds, type, volume, when = 0, slideTo = null) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + when;
  const osc = audio.ctx.createOscillator();
  const gain = audio.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + seconds);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

/** The scan ping: a bright blip that falls as the pulse goes out. */
export function playScan(audio) {
  if (!ensureContext(audio)) return;
  tone(audio, 880, 0.5, 'sine', 0.22, 0, 440);
}

/** A discovery lands: a rising three-note chime. */
export function playDiscovery(audio) {
  if (!ensureContext(audio)) return;
  tone(audio, 523.25, 0.35, 'triangle', 0.25, 0);
  tone(audio, 659.25, 0.35, 'triangle', 0.25, 0.09);
  tone(audio, 783.99, 0.6, 'triangle', 0.28, 0.18);
}

/** A dull thud when an asteroid hits the hull. */
export function playThud(audio) {
  if (!ensureContext(audio)) return;
  tone(audio, 90, 0.25, 'sawtooth', 0.2, 0, 55);
}

/** A soft clunk when the ship docks at the beacon to refuel. */
export function playDock(audio) {
  if (!ensureContext(audio)) return;
  tone(audio, 220, 0.2, 'sine', 0.2, 0);
  tone(audio, 330, 0.3, 'sine', 0.18, 0.08);
}

/** A short alarm when fuel runs low. */
export function playAlarm(audio) {
  if (!ensureContext(audio)) return;
  tone(audio, 440, 0.18, 'square', 0.1, 0);
  tone(audio, 440, 0.18, 'square', 0.1, 0.22);
}

/** Thrust hum follows the flame: call every frame with 0..1. */
export function setThrustHum(audio, level) {
  if (!ensureContext(audio) || audio.muted) {
    if (audio.humGain) audio.humGain.gain.value = 0;
    return;
  }
  if (!audio.hum) {
    const buffer = audio.ctx.createBuffer(1, audio.ctx.sampleRate, audio.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const noise = audio.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = audio.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    audio.humGain = audio.ctx.createGain();
    audio.humGain.gain.value = 0;
    noise.connect(filter);
    filter.connect(audio.humGain);
    audio.humGain.connect(audio.master);
    noise.start();
    audio.hum = noise;
  }
  audio.humGain.gain.setTargetAtTime(level * 0.05, audio.ctx.currentTime, 0.05);
}
