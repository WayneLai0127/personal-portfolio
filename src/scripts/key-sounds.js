// The key sounds, synthesised so there is nothing to download. Each takes any AudioContext and a strength from 0 to 1.
const between = (a, b) => a + Math.random() * (b - a);

function noise(ctx, t, { len, fade = 5, type, freq, q, gain }) {
  const n = Math.floor(ctx.sampleRate * len), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, fade);
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain;
  src.connect(f).connect(g).connect(ctx.destination); src.start(t);
}
function tone(ctx, t, { from, to, glide, len, gain }) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine';
  o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + glide);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.01);
}

export const SOUNDS = {
  // Electro-capacitive: one soft, low, rounded thock.
  topre(ctx, strength = 1, t = ctx.currentTime) {
    noise(ctx, t, { len: 0.07, type: 'lowpass', freq: between(420, 540), q: 0.6, gain: 0.3 * strength });
    tone(ctx, t, { from: between(118, 132), to: 62, glide: 0.09, len: 0.11, gain: 0.2 * strength });
  },
  // Tactile switch: a sharp bump on the way down, then a crisp bottom-out.
  tactile(ctx, strength = 1, t = ctx.currentTime) {
    const hit = t + between(0.013, 0.018);
    noise(ctx, t, { len: 0.012, type: 'bandpass', freq: between(2900, 3400), q: 1.4, gain: 0.18 * strength });
    noise(ctx, hit, { len: 0.05, fade: 6, type: 'bandpass', freq: between(1500, 1800), q: 0.9, gain: 0.3 * strength });
    noise(ctx, hit, { len: 0.014, type: 'highpass', freq: 4200, q: 0.7, gain: 0.045 * strength });
    tone(ctx, hit, { from: between(300, 330), to: 210, glide: 0.05, len: 0.06, gain: 0.065 * strength });
  },
};
