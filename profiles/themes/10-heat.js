// Heat (buttons follow the engine speed: blue, purple, red, orange)
function theme(f) {
  const S = [[0, 60, 255], [120, 0, 255], [255, 0, 60], [255, 110, 0]];
  const h = Math.max(0, Math.min(.999, (f.ratio - .3) / .7)) * 3, i = Math.floor(h);
  const c = f.mix(S[i], S[i + 1], h - i);
  return { color: (x, y, ring) => ring ? f.dim(c, .7) : c, dot: [0, 255, 150], limiter: [S[0], S[3]],
    rev: [S[0], S[1], S[2], S[2], S[3]], shift: S[2],
    idle: (i, x) => f.dim(S[0], .45 + .55 * f.wave(f.t / 4 - x * .5)) };
}
