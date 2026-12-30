// Ice
function theme(f) {
  const C = [0, 210, 255], B = [0, 50, 255];
  return { color: (x, y, ring) => x > .9 ? B : C, dot: [255, 90, 0], limiter: [C, B],
    rev: [B, B, C, C, [160, 0, 255]], shift: [160, 0, 255] };
}
