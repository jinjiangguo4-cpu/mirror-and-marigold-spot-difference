// audio.js — tiny synthesized sound effects, no audio files.
// A WebAudio context is created lazily on the first user gesture, so the
// page never tries to make noise before the player has touched it.

window.MMAudio = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, start, duration, type = 'sine', gain = 0.16) {
    const ac = ensureContext();
    if (!ac || !enabled) return;
    const t0 = ac.currentTime + start;
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.018);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(amp).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  function setSoundEnabled(on) {
    enabled = on;
    if (on) ensureContext();
  }

  function soundEnabled() {
    return enabled;
  }

  /** A bright two-note chime; pitch climbs with the streak. */
  function playFind(streak = 1) {
    const lift = Math.min(streak - 1, 6) * 40;
    tone(880 + lift, 0, 0.22, 'sine', 0.18);
    tone(1318 + lift, 0.09, 0.3, 'sine', 0.16);
    tone(1760 + lift, 0.18, 0.34, 'triangle', 0.1);
  }

  /** A low, forgiving thud for a wrong guess. */
  function playMiss() {
    tone(196, 0, 0.24, 'triangle', 0.2);
    tone(147, 0.05, 0.3, 'sine', 0.16);
  }

  /** A soft shimmer when a hint is spent. */
  function playHint() {
    tone(1046, 0, 0.3, 'sine', 0.1);
    tone(1568, 0.12, 0.36, 'sine', 0.09);
    tone(2093, 0.24, 0.4, 'sine', 0.06);
  }

  /** A little fanfare for finishing a scene. */
  function playWin() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((freq, i) => tone(freq, i * 0.13, 0.42, 'triangle', 0.16));
  }

  /** A descending sigh when time runs out. */
  function playTimeUp() {
    const notes = [659, 523, 392, 330];
    notes.forEach((freq, i) => tone(freq, i * 0.18, 0.4, 'sine', 0.15));
  }

  /** One tick per second in the final ten seconds. */
  function playTick() {
    tone(1175, 0, 0.07, 'square', 0.045);
  }

  return {
    setSoundEnabled, soundEnabled, playFind, playMiss,
    playHint, playWin, playTimeUp, playTick,
  };
})();
