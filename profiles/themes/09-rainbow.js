// Rainbow (mirrored flow)
function theme(f) {
  const S = [[255, 0, 0], [255, 130, 0], [220, 220, 0], [0, 255, 40], [0, 200, 255], [40, 0, 255], [230, 0, 220]];
  return { color: (x, y, ring) => f.pal(S, y * .6 + x * .2 - f.t / 7), dot: [255, 0, 120], limiter: [[255, 130, 0], [40, 0, 255]],
    rev: [S[5], S[4], S[3], S[1], S[0]], shift: S[0],
    idle: (i, x) => f.pal(S, x * .6 - f.t / 4) };
}
