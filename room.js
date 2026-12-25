// Lobby room static, made here from random numbers and two low tones. No recording is used.
// Every loop is plain random noise, so its ends match by nature: the filters run on across the seam and there is no click.
export function room(ctx) {
  const out = ctx.createGain(), join = (...n) => n.reduce((a, b) => (a.connect(b), b));
  const noise = (seconds, make) => { const b = ctx.createBuffer(2, Math.round(seconds * ctx.sampleRate), ctx.sampleRate); for (const c of [0, 1]) { const d = b.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = make(); } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s; };
  const filter = (type, f, q = .7) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; return n; };
  const gain = (v) => { const g = ctx.createGain(); g.gain.value = v; return g; };
  const hiss = () => Math.random() * 2 - 1, tick = () => (Math.random() < 2.2 / ctx.sampleRate ? hiss() : 0); // about two ticks a second
  const air = gain(.30); join(noise(13, hiss), filter('lowpass', 240), filter('highpass', 45), air, out);        // the room
  join(noise(11, hiss), filter('bandpass', 700, .5), gain(.10), out);                                          // far away air
  join(noise(7, hiss), filter('highpass', 2400), filter('lowpass', 7500), gain(.022), out);                      // light static
  join(noise(17, tick), filter('bandpass', 2600, 1.2), gain(.45), out);                                          // its small ticks
  for (const [f, v] of [[60, .020], [120, .011], [180, .003]]) { const o = ctx.createOscillator(); o.frequency.value = f; o.start(); join(o, gain(v), out); } // the hum
  const slow = ctx.createOscillator(); slow.frequency.value = .07; slow.start(); join(slow, gain(.05)).connect(air.gain); // the room breathes a little
  return out;
}
