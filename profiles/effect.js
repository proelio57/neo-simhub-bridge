// ---- shared effect: theme colours + flags + pit limiter + rev lights ----
const PART = '@PART@';
const W = @WHEEL@; // wheel layout, see make.py
const OFF = '#FF000000', SHIFT_MS = 180;
const is = (p) => { const v = $prop(p); return v === true || v == 1; };
const mix = (a, b, k) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * k);
const hex = (c) => '#FF' + c.map((v) => ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2)).join('').toUpperCase();
// cyclic palette: p = 0..1 runs once through all colours
const pal = (list, p) => { const q = (((p % 1) + 1) % 1) * list.length, i = Math.floor(q) % list.length; return mix(list[i], list[(i + 1) % list.length], q - Math.floor(q)); };
const wave = (p) => 0.5 + 0.5 * Math.sin(p * 2 * Math.PI);
const dim = (c, k) => mix([0, 0, 0], c, k);

const now = Date.now(), t = (now % 100000000) / 1000;
const on = (ms) => Math.floor(now / ms) % 2 == 0;
const inGame = is('DataCorePlugin.GameRunning');
let shift = $prop('CarSettings_CurrentGearRedLineRPM');
if (!(shift > 0)) shift = $prop('CarSettings_RedLineRPM');
if (!(shift > 0)) shift = ($prop('MaxRpm') || 0) * 0.97;
const ratio = inGame && shift > 0 ? ($prop('Rpms') || 0) / shift : 0;
const T = theme({ t: t, ratio: ratio, mix: mix, pal: pal, wave: wave, dim: dim });

// first colour, second colour, blink time in ms (null = dark)
const flag = !inGame ? null : is('Flag_Red') ? ['#FFFF0000', OFF, 100] : is('Flag_Black') ? ['#FFFF0080', OFF, 250]
  : is('Flag_Checkered') ? ['#FF7000FF', '#FFFF6000', 200] : is('Flag_Yellow') ? ['#FFFFC000', OFF, 200]
  : is('Flag_Blue') ? ['#FF0020FF', OFF, 200] : is('Flag_Green') ? ['#FF00FF50', OFF, 200] : null;
const flagNow = flag ? (on(flag[2]) ? flag[0] : flag[1]) : null;
const limiter = inGame && is('PitLimiterOn');
const A = T.limiter ? hex(T.limiter[0]) : OFF, B = T.limiter ? hex(T.limiter[1]) : OFF;

if (PART == 'buttons') {
  const out = W.buttons.map((p) => hex(T.color(p[0], p[1], false)));
  W.rings.forEach((p) => out.push(hex(T.color(p[0], p[1], true))));
  W.rings.forEach(() => out.push(hex(T.dot)));            // selected encoder position
  if (limiter) W.limiterPair.forEach((i) => { out[i] = on(300) ? A : OFF; });
  if (flag) W.flagPair.forEach((i) => { out[i] = flagNow; });
  return out;
}

if (PART == 'ring') {
  if (T.fixed) return T.fixed;
  const N = W.ring, half = N / 2, flash = on(SHIFT_MS);
  const hold = $prop('Gear') == $prop('CarSettings_MaxGears');
  const spotOn = Math.floor(now / 100) % 3 != 2;
  const out = [];
  for (let i = 0; i < N; i++) {
    const d = (i - W.top + N + half) % N - half;           // LEDs away from 12 o'clock, clockwise = positive
    const u = 1 - Math.abs(d) / half, right = d > 0;       // u: 0 = bottom, 1 = top
    const x = Math.min(1, Math.sin(Math.PI * u) * 1.28), y = (1 + Math.cos(Math.PI * u)) / 2;
    const glow = T.color(x, y, false);
    let c = hex(inGame ? dim(glow, .45) : T.idle ? T.idle(i, u) : glow);
    if (inGame) {
      if (limiter) c = (Math.floor(i / 5) + Math.floor(now / 300)) % 2 ? A : B;
      else if (ratio >= 1) c = hold || flash ? hex(T.shift) : OFF;
      else {
        if (ratio >= 0.75 + 0.25 * u) c = hex(T.rev[Math.min(4, Math.floor(u * 5))]); // both sides, bottom to top
        if (flag && on(flag[2])) c = flag[0];
        else if (flag && flag[1] != OFF) c = flag[1];
      }
      if (u > .3 && u < .7 && spotOn && is(right ? 'SpotterCarRight' : 'SpotterCarLeft')) c = '#FFFF0000';
    }
    out.push(c);
  }
  return out;
}

const N = W.strip, C = (N - 1) / 2;                         // C = centre LED
const out = new Array(N).fill(OFF);
if (!inGame) {
  if (T.idle) for (let i = 0; i < N; i++) out[i] = hex(T.idle(i, Math.abs(i - C) / C));
  return out;
}
if (limiter) return out.map((_, i) => (i % 2 == 0) == on(300) ? A : B);
if (ratio >= 1) {
  // shift now: everything blinks together in one colour, solid in the top gear
  const hold = $prop('Gear') == $prop('CarSettings_MaxGears');
  out.fill(hold || on(SHIFT_MS) ? hex(T.shift) : OFF);
} else {
  for (let s = 0; s <= C && ratio >= 0.75 + 0.25 * s / (C + 1); s++) // both ends to the centre
    out[s] = out[N - 1 - s] = hex(T.rev[Math.floor(s * 5 / (C + 1))]);
}
if (flag) for (let i = 0; i < W.flagLeds; i++) out[i] = out[N - 1 - i] = flagNow;
return out;
