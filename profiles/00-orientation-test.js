// Orientation test
// Seven LEDs around 12 o'clock, left to right: green, cyan, blue, ORANGE, red, pink, yellow.
// Orange must be exactly at the top. If not, move "top" in make.py by the number of LEDs it is off.
function theme() {
  const marks = ['#FF00FF00', '#FF00FFFF', '#FF0020FF', '#FFFF6000', '#FFFF0000', '#FFFF0090', '#FFFFFF00'];
  const c = new Array(W.ring).fill('#FF000000');
  marks.forEach((m, k) => { c[(W.top + k - 3 + W.ring) % W.ring] = m; });
  return { fixed: c };
}
