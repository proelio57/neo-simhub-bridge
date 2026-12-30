// Vice Sunset (inspired by GTA VI: Miami sunset in orange, pink and magenta, teal accents)
function theme(f) {
  const S = [[255, 110, 0], [255, 60, 50], [255, 0, 110], [220, 0, 190], [255, 0, 110], [255, 60, 50]];
  const TEAL = [0, 220, 200];
  return { color: (x, y, ring) => ring ? TEAL : f.pal(S, y * .45 + f.t / 12),
    dot: S[0], limiter: [S[2], TEAL],
    rev: [S[0], S[1], S[2], S[2], S[3]], shift: TEAL,
    idle: (i, x) => f.pal(S, x * .45 - f.t / 6) };
}
