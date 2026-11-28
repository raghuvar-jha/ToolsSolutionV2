/**
 * Splits a multi-word label into two lines at the most balanced word break, the way the
 * Moglix category rail sets its labels ("24 hrs / Delivery", "Safety / Supplies").
 * Single words stay on one line.
 */
export function splitLabel(label: string): [string] | [string, string] {
  const words = label.trim().split(/\s+/);
  if (words.length < 2) return [label.trim()];
  let best: [string, string] = [words[0] ?? "", words.slice(1).join(" ")];
  let bestCost = Infinity;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(" ");
    const b = words.slice(i).join(" ");
    const cost = Math.max(a.length, b.length);
    if (cost < bestCost) {
      best = [a, b];
      bestCost = cost;
    }
  }
  return best;
}
