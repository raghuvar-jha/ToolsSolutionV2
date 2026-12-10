/**
 * Banner layout helpers (SVG) for the photo banners built by `pnpm images:photos`.
 * HERO and PROMO4 artwork covers the site's live text panel, so it carries the banner copy (Roboto, like
 * the site); SERVICE3 draws its copy on top, so those banners keep their left side plain.
 */

export const BRAND_GRADIENT = `<linearGradient id="brandBg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#162559"/><stop offset=".45" stop-color="#1c398e"/><stop offset="1" stop-color="#2a7af7"/></linearGradient>
<filter id="cardShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#0b1437" flood-opacity=".35"/></filter>`;

export const svgDoc = (w: number, h: number, body: string, defs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${BRAND_GRADIENT}${defs}</defs>${body}</svg>`;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let uid = 0;

/** Rough Roboto advance (em) to wrap a title into at most two lines within maxWidth. */
function wrap(text: string, size: number, maxWidth: number): string[] {
  const fits = (t: string) => t.length * size * 0.56 <= maxWidth;
  if (fits(text)) return [text];
  const words = text.split(" ");
  for (let i = words.length - 1; i > 0; i--) {
    const a = words.slice(0, i).join(" ");
    if (fits(a)) return [a, words.slice(i).join(" ")];
  }
  return [text];
}

/** Eyebrow (optional), bold title (wraps to two lines), subtitle and a white SHOP NOW chip. */
export function copyBlock(o: { x: number; y: number; title: string; subtitle: string; eyebrow?: boolean; title1: number; sub: number; chip: number; maxWidth: number }) {
  const lines = wrap(o.title, o.title1, o.maxWidth);
  let y = o.y;
  let out = "";
  if (o.eyebrow) {
    out += `<text x="${o.x}" y="${y}" font-family="Roboto, Arial" font-weight="500" font-size="${o.sub * 0.6}" letter-spacing="${o.sub * 0.15}" fill="#dbeafe">TOOLS SOLUTIONS</text>`;
    y += o.title1 * 1.15;
  }
  for (const line of lines) {
    out += `<text x="${o.x}" y="${y}" font-family="Roboto, Arial" font-weight="700" font-size="${o.title1}" fill="#fff">${esc(line)}</text>`;
    y += o.title1 * 1.1;
  }
  y += o.sub * 0.15;
  out += `<text x="${o.x}" y="${y}" font-family="Roboto, Arial" font-weight="500" font-size="${o.sub}" fill="#dbeafe">${esc(o.subtitle)}</text>`;
  y += o.sub * 0.75;
  const ch = o.chip;
  const cw = ch * 4.1;
  out += `<rect x="${o.x}" y="${y}" width="${cw}" height="${ch}" rx="${ch * 0.12}" fill="#fff"/>
    <text x="${o.x + ch * 0.45}" y="${y + ch * 0.64}" font-family="Roboto, Arial" font-weight="700" font-size="${ch * 0.4}" letter-spacing="${ch * 0.02}" fill="#1d4ed8">SHOP NOW</text>
    <path d="M${o.x + cw - ch * 0.85} ${y + ch / 2}h${ch * 0.42}m-${ch * 0.16} -${ch * 0.16}l${ch * 0.16} ${ch * 0.16}l-${ch * 0.16} ${ch * 0.16}" stroke="#1d4ed8" stroke-width="${ch * 0.07}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return out;
}

/** A square product photo (already filled to its frame) on a rounded white card with a soft shadow. */
export function photoCard(href: string, x: number, y: number, size: number) {
  const id = `card${uid++}`;
  const r = size * 0.06;
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${r}"/></clipPath>
    <rect x="${x}" y="${y}" width="${size}" height="${size}" rx="${r}" fill="#fff" filter="url(#cardShadow)"/>
    <image href="${href}" x="${x}" y="${y}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`;
}

/** A photo filling a region (cover), its left edge fading into the background so it blends with the copy side. */
export function photoPanel(href: string, x: number, y: number, w: number, h: number, fade = 0.35) {
  const id = `panel${uid++}`;
  return `<linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset="${fade}" stop-color="#fff"/></linearGradient>
    <mask id="${id}m"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id}g)"/></mask>
    <image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" mask="url(#${id}m)"/>`;
}
