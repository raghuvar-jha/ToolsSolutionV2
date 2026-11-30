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

export type HighlightPart = { text: string; match: boolean };

/**
 * Splits `text` into matched / unmatched runs for the search suggest dropdown. Every letter/number
 * run in `query` is matched case-insensitively anywhere in `text`, longest token first:
 * highlightParts("Bosch GWS 600", "gws bos") → [Bos][ch ][GWS][ 600].
 */
export function highlightParts(text: string, query: string): HighlightPart[] {
  const tokens = [...new Set(query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])].sort((a, b) => b.length - a.length);
  if (tokens.length === 0) return [{ text, match: false }];
  const pattern = new RegExp(tokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "giu");
  const parts: HighlightPart[] = [];
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    const start = m.index;
    if (start > last) parts.push({ text: text.slice(last, start), match: false });
    const prev = parts.at(-1);
    // Adjacent matches ("power" + "lock" tokens) merge into one highlighted run.
    if (prev?.match && start === last) prev.text += m[0];
    else parts.push({ text: m[0], match: true });
    last = start + m[0].length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), match: false });
  return parts;
}
