// Mint
function theme(f) {
  const G = [0, 255, 90], M = [0, 190, 170];
  return { color: (x, y, ring) => x > .9 ? M : G, dot: [255, 60, 130], limiter: [G, M],
    rev: [G, G, M, [255, 150, 0], [255, 0, 40]], shift: [255, 0, 40] };
}
