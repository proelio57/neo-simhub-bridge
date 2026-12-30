// Racing Red
function theme(f) {
  const R = [255, 0, 0], A = [255, 120, 0];
  return { color: (x, y, ring) => x > .9 ? R : A, dot: [255, 0, 0], limiter: [R, A],
    rev: [[255, 180, 0], A, A, R, R], shift: [0, 60, 255] };
}
