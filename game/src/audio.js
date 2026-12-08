// Synthesised sound effects (WebAudio oscillators + noise, no audio files).
// Created lazily on the first user gesture so headless playtests stay silent.
export function createAudio(state) {
  let ctx = null;
  let crowdGain = null;
  let crowdSrc = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // Crowd bed: looped filtered noise, quiet under play, loud after goals.
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      crowdSrc = ctx.createBufferSource();
      crowdSrc.buffer = buf;
      crowdSrc.loop = true;
      const filt = ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = 500;
      filt.Q.value = 0.6;
      crowdGain = ctx.createGain();
      crowdGain.gain.value = 0.015;
      crowdSrc.connect(filt).connect(crowdGain).connect(ctx.destination);
      crowdSrc.start();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function beep(freq, dur, type, vol, slideTo) {
    if (state.muted) return;
    const ac = ensure();
    if (!ac) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(vol, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(ac.currentTime + dur);
  }

  function noiseBurst(dur, vol, freq) {
    if (state.muted) return;
    const ac = ensure();
    if (!ac) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filt = ac.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = freq || 900;
    const g = ac.createGain();
    g.gain.value = vol;
    src.connect(filt).connect(g).connect(ac.destination);
    src.start();
  }

  return {
    unlock() {
      ensure();
    },
    kick(power) {
      beep(140 + power * 60, 0.09, 'triangle', 0.25, 60);
      noiseBurst(0.06, 0.12, 700);
    },
    pass() {
      beep(220, 0.06, 'sine', 0.15, 160);
    },
    whistle(long) {
      beep(2100, long ? 0.7 : 0.22, 'square', 0.08);
      setTimeout(() => beep(2100, long ? 0.7 : 0.22, 'square', 0.08), long ? 0 : 260);
      if (long) setTimeout(() => beep(2100, 0.9, 'square', 0.08), 800);
    },
    goal() {
      noiseBurst(1.4, 0.5, 800);
      beep(523, 0.5, 'sine', 0.12, 784);
      if (crowdGain) crowdGain.gain.linearRampToValueAtTime(0.09, ctx.currentTime + 0.1);
      if (crowdGain) crowdGain.gain.linearRampToValueAtTime(0.015, ctx.currentTime + 3.5);
    },
    post() {
      beep(1180, 0.18, 'sine', 0.2, 900);
    },
    setCrowd(level) {
      if (crowdGain && ctx) crowdGain.gain.linearRampToValueAtTime(0.01 + level * 0.03, ctx.currentTime + 0.5);
    },
  };
}
