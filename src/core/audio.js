// Áudio sintetizado via WebAudio (sem arquivos externos)
let ctx = null;
let master = null;
let musicGain = null;
let musicNodes = [];
let currentTrack = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function noiseBuffer(c, dur) {
  const b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function tone(type, f0, f1, dur, vol = 0.3, delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur, vol = 0.3, freq = 1200, q = 1, type = 'bandpass', delay = 0) {
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const s = c.createBufferSource(); s.buffer = noiseBuffer(c, dur);
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t);
}

export const SFX = {
  unlock() { ac(); },
  slash() { noise(0.12, 0.25, 3200, 0.8, 'highpass'); tone('triangle', 900, 300, 0.08, 0.08); },
  hit() { noise(0.1, 0.35, 900, 1.2); tone('square', 180, 60, 0.12, 0.12); },
  hurt() { tone('sawtooth', 300, 80, 0.25, 0.18); noise(0.2, 0.2, 500); },
  jump() { tone('triangle', 260, 520, 0.12, 0.1); },
  land() { noise(0.06, 0.12, 300, 1, 'lowpass'); },
  dash() { noise(0.18, 0.2, 1800, 0.6, 'bandpass'); },
  block() { tone('square', 1200, 900, 0.08, 0.1); noise(0.08, 0.25, 4000, 2); },
  magic() { tone('sine', 220, 880, 0.35, 0.15); tone('sine', 330, 1320, 0.35, 0.08, 0.05); },
  enemyShot() { tone('sine', 700, 300, 0.2, 0.08); },
  enemyDie() { noise(0.35, 0.25, 600, 0.7); tone('sawtooth', 200, 40, 0.4, 0.1); },
  pickup() { tone('sine', 660, 990, 0.1, 0.12); tone('sine', 990, 1320, 0.12, 0.1, 0.08); },
  slam() { noise(0.6, 0.5, 120, 0.7, 'lowpass'); tone('sine', 90, 30, 0.6, 0.4); },
  text() { tone('square', 520 + Math.random() * 60, 500, 0.025, 0.02); },
  portal() { tone('sine', 110, 880, 1.4, 0.2); noise(1.4, 0.15, 2000, 0.5); },
  bossRoar() { tone('sawtooth', 120, 60, 0.9, 0.25); noise(0.9, 0.3, 300, 0.6); },
  select() { tone('triangle', 440, 660, 0.08, 0.1); },
};

// Música ambiente procedural (órgão gótico + drone)
const TRACKS = {
  title: { root: 110, prog: [0, -4, -2, -7], tempo: 3.2, pulse: false },
  clearing: { root: 98, prog: [0, 3, -2, -5], tempo: 3.0, pulse: false },
  library: { root: 110, prog: [0, -4, 3, -2], tempo: 2.4, pulse: true },
  hall: { root: 130.8, prog: [0, -5, -2, -4], tempo: 3.6, pulse: false },
  boss: { root: 82.4, prog: [0, 1, 0, -2], tempo: 1.2, pulse: true },
  fireplace: { root: 146.8, prog: [0, -5, -3, -7], tempo: 3.8, pulse: false },
};

function stopNodes() {
  for (const n of musicNodes) { try { n.stop(); } catch (e) { /* noop */ } }
  musicNodes = [];
}

export function playMusic(name) {
  if (currentTrack === name) return;
  const c = ac(); if (!c) return;
  currentTrack = name;
  if (musicGain) {
    musicGain.gain.cancelScheduledValues(c.currentTime);
    musicGain.gain.setTargetAtTime(0.0001, c.currentTime, 0.3);
  }
  setTimeout(() => {
    if (currentTrack !== name) return;
    stopNodes();
    clearInterval(playMusic._timer);
    const tr = TRACKS[name]; if (!tr) return;
    musicGain.gain.setTargetAtTime(0.22, c.currentTime, 0.8);
    let step = 0;
    const minor = [0, 3, 7, 12];
    const playChord = () => {
      const t = c.currentTime;
      const rootSemi = tr.prog[step % tr.prog.length];
      const base = tr.root * Math.pow(2, rootSemi / 12);
      const dur = tr.tempo;
      minor.forEach((iv, i) => {
        const o = c.createOscillator(); const g = c.createGain(); const f = c.createBiquadFilter();
        o.type = i === 0 ? 'sawtooth' : 'triangle';
        o.frequency.value = base * Math.pow(2, iv / 12) * (i === 0 ? 0.5 : 1);
        f.type = 'lowpass'; f.frequency.value = 900;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(i === 0 ? 0.12 : 0.07, t + dur * 0.3);
        g.gain.linearRampToValueAtTime(0.0001, t + dur * 1.05);
        o.connect(f); f.connect(g); g.connect(musicGain);
        o.start(t); o.stop(t + dur * 1.1);
        musicNodes.push(o);
      });
      if (tr.pulse) {
        for (let b = 0; b < 4; b++) {
          const o = c.createOscillator(); const g = c.createGain();
          const bt = t + (dur / 4) * b;
          o.type = 'square'; o.frequency.value = base * (b % 2 ? 1 : 0.5);
          g.gain.setValueAtTime(0.05, bt); g.gain.exponentialRampToValueAtTime(0.0001, bt + 0.18);
          o.connect(g); g.connect(musicGain); o.start(bt); o.stop(bt + 0.2);
          musicNodes.push(o);
        }
      }
      // melodia esparsa
      if (Math.random() < 0.7) {
        const scale = [0, 2, 3, 5, 7, 8, 10, 12];
        const o = c.createOscillator(); const g = c.createGain();
        const nt = t + Math.random() * dur * 0.5;
        o.type = 'sine';
        o.frequency.value = base * 2 * Math.pow(2, scale[Math.floor(Math.random() * scale.length)] / 12);
        g.gain.setValueAtTime(0.0001, nt); g.gain.linearRampToValueAtTime(0.06, nt + 0.1);
        g.gain.exponentialRampToValueAtTime(0.0001, nt + dur * 0.6);
        o.connect(g); g.connect(musicGain); o.start(nt); o.stop(nt + dur * 0.7);
        musicNodes.push(o);
      }
      musicNodes = musicNodes.slice(-60);
      step++;
    };
    playChord();
    playMusic._timer = setInterval(playChord, tr.tempo * 1000);
  }, 400);
}

export function stopMusic() {
  currentTrack = null;
  clearInterval(playMusic._timer);
  if (ctx && musicGain) musicGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
}
