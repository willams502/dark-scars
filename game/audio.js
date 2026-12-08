// ============================================================================
// DARK SCARS — Áudio Procedural (Web Audio API — zero arquivos externos)
// ============================================================================

const SFX = (() => {
  let ctx = null;

  function ensure() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', gainVal = 0.14, freqEnd = null) {
    const c = ensure();
    if (!c) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), c.currentTime + duration);
    }
    g.gain.setValueAtTime(gainVal, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(g);
    g.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + duration);
  }

  return {
    sword() {
      tone(340, 0.09, 'sawtooth', 0.1, 120);
      tone(620, 0.06, 'triangle', 0.07, 260);
    },
    hit() {
      tone(150, 0.08, 'square', 0.12, 55);
    },
    crit() {
      tone(520, 0.12, 'sawtooth', 0.13, 980);
      tone(220, 0.12, 'square', 0.1, 80);
    },
    shield() {
      tone(260, 0.16, 'triangle', 0.16, 480);
      tone(540, 0.14, 'sine', 0.1, 320);
    },
    dash() {
      tone(440, 0.1, 'sine', 0.08, 180);
    },
    sealCast() {
      tone(140, 0.35, 'sawtooth', 0.12, 260);
      tone(280, 0.35, 'sine', 0.08, 190);
    },
    sealBoom() {
      tone(110, 0.38, 'sawtooth', 0.2, 32);
      tone(320, 0.25, 'triangle', 0.12, 70);
    },
    hurt() {
      tone(130, 0.18, 'sawtooth', 0.18, 48);
    },
    bossSlam() {
      tone(85, 0.4, 'sawtooth', 0.22, 28);
      tone(180, 0.28, 'square', 0.12, 42);
    },
    boon() {
      tone(440, 0.14, 'triangle', 0.12, 554);
      setTimeout(() => tone(659, 0.24, 'triangle', 0.12, 880), 90);
    },
    ui() {
      tone(520, 0.05, 'sine', 0.06, 660);
    }
  };
})();
