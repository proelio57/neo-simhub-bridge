// Synthwave (breathing neon, scanner on the strip)
function theme(f) {
  const M = [255, 0, 200], C = [0, 200, 255], V = [90, 0, 255], b = f.wave(f.t / 3);
  return { color: (x, y, ring) => ring ? V : x > .9 ? f.mix(M, V, b) : f.mix(V, C, b), dot: M, limiter: [M, C],
    rev: [C, C, V, M, M], shift: M,
    idle: (i, x) => f.dim(M, Math.max(.3, 1 - Math.abs(x - f.wave(f.t / 2.4)) * 2)) };
}
