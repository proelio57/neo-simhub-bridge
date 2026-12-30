// Lava (flickering embers)
function theme(f) {
  const k = (s) => .5 + .25 * Math.sin(f.t * 5.1 + s * 9) + .25 * Math.sin(f.t * 8.3 + s * 23);
  const L = (s) => f.mix([150, 0, 0], [255, 110, 0], k(s));
  return { color: (x, y, ring) => L(x * .7 + y), dot: [255, 200, 0], limiter: [[255, 0, 0], [255, 150, 0]],
    rev: [[150, 0, 0], [220, 20, 0], [255, 60, 0], [255, 120, 0], [255, 200, 0]], shift: [255, 200, 0],
    idle: (i, x) => L(x) };
}
