// Aurora (slow northern lights)
function theme(f) {
  const S = [[0, 255, 110], [0, 180, 190], [70, 40, 255], [170, 0, 230], [0, 180, 190]];
  return { color: (x, y, ring) => f.pal(S, x * .3 + y * .35 + f.t / 16), dot: [255, 60, 130], limiter: [S[0], S[3]],
    rev: [S[0], S[1], S[2], S[3], [255, 0, 110]], shift: [255, 0, 110],
    idle: (i, x) => f.dim(f.pal(S, x * .4 + f.t / 10), .6 + .4 * f.wave(x * .8 - f.t / 5)) };
}
