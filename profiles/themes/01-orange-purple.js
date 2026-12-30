// Orange & Purple
function theme(f) {
  const O = [255, 90, 0], P = [130, 0, 255];
  return { color: (x, y, ring) => x > .9 ? O : P, dot: [255, 170, 0], limiter: [O, P],
    rev: [O, O, P, P, [255, 0, 40]], shift: [255, 0, 40] };
}
