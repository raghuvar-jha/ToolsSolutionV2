/**
 * Category rail icons (DESIGN.md §5.3, 03-category-rail.png): small "real look" product clusters,
 * shaded like product photos, drawn as original SVG on a 96×96 canvas (shown at 32×32, so 3× for
 * retina). `pnpm images:icons` rasterises them to public/images/icons/categories/{slug}.webp.
 * These are image assets, not components, so literal colours are fine here (CLAUDE.md rule 3 covers components).
 */

const defs = `
<defs>
  <linearGradient id="steel" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8b95a3"/><stop offset=".45" stop-color="#eef1f5"/><stop offset="1" stop-color="#6b7480"/></linearGradient>
  <linearGradient id="steelV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1f3f6"/><stop offset=".5" stop-color="#b9c0ca"/><stop offset="1" stop-color="#7b8592"/></linearGradient>
  <linearGradient id="blue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b82f6"/><stop offset="1" stop-color="#1e3a8a"/></linearGradient>
  <linearGradient id="teal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2dd4bf"/><stop offset="1" stop-color="#0f766e"/></linearGradient>
  <linearGradient id="yellow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde047"/><stop offset="1" stop-color="#ca8a04"/></linearGradient>
  <linearGradient id="orange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdba74"/><stop offset="1" stop-color="#ea580c"/></linearGradient>
  <linearGradient id="red" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f87171"/><stop offset="1" stop-color="#b91c1c"/></linearGradient>
  <linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5563"/><stop offset="1" stop-color="#111827"/></linearGradient>
  <linearGradient id="wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d6a565"/><stop offset=".5" stop-color="#f0c98d"/><stop offset="1" stop-color="#a86f32"/></linearGradient>
  <linearGradient id="green" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ade80"/><stop offset="1" stop-color="#15803d"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#fff7ae"/><stop offset=".5" stop-color="#fbbf24"/><stop offset="1" stop-color="#f97316" stop-opacity="0"/></radialGradient>
  <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2" stdDeviation="1.6" flood-color="#0f172a" flood-opacity=".28"/></filter>
</defs>`;

const svg = (body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">${defs}<g filter="url(#sh)">${body}</g></svg>`;

export const CATEGORY_ICONS: Record<string, string> = {
  // "24" with a clock sweep and HOURS, like Moglix's 24 hrs mark (brand blue + orange instead of red).
  "24-hrs-delivery": svg(`
    <path d="M16 50a32 32 0 1 1 10 23" fill="none" stroke="url(#blue)" stroke-width="7" stroke-linecap="round"/>
    <path d="M10 44l6 9 8-7" fill="none" stroke="#1e3a8a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="52" y="60" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="34" fill="url(#orange)" stroke="#9a3412" stroke-width="1">24</text>
    <rect x="30" y="64" width="44" height="13" rx="3" fill="#1e3a8a"/>
    <text x="52" y="74.5" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="10" fill="#fff" letter-spacing="1">HOURS</text>`),

  // Annular cutter (toothed steel cylinder, gold TiN band) beside a twist drill bit.
  "cutting-drilling": svg(`
    <rect x="62" y="10" width="9" height="20" rx="2" fill="url(#steel)"/>
    <path d="M60 30h13l-1 46-5.5 10-5.5-10z" fill="url(#steel)"/>
    ${[36, 46, 56, 66].map((y) => `<path d="M60.5 ${y}l12-6" stroke="#6b7480" stroke-width="2"/>`).join("")}
    <rect x="22" y="12" width="12" height="18" rx="2" fill="url(#steel)"/>
    <rect x="12" y="30" width="32" height="40" rx="3" fill="url(#steel)"/>
    <rect x="12" y="36" width="32" height="8" fill="#d4a017" opacity=".85"/>
    <path d="M12 70l4 8 4-8 4 8 4-8 4 8 4-8 4 8 4-8" fill="#9aa3ae" stroke="#6b7480" stroke-width="1.2" stroke-linejoin="round"/>
    <ellipse cx="28" cy="30" rx="16" ry="3" fill="#dfe3e8"/>`),

  // Cordless drill: teal body, black grip, battery pack, steel chuck.
  "power-tools": svg(`
    <path d="M14 22h44a10 10 0 0 1 10 10v6a8 8 0 0 1-8 8H38l-6 6H18a6 6 0 0 1-6-6V26z" fill="url(#teal)"/>
    <rect x="68" y="27" width="10" height="16" rx="2" fill="url(#dark)"/>
    <rect x="78" y="31" width="12" height="8" rx="1.5" fill="url(#steelV)"/>
    <path d="M24 46h16l-4 26H22z" fill="url(#dark)"/>
    <rect x="15" y="70" width="32" height="14" rx="3" fill="url(#dark)"/>
    <rect x="18" y="73" width="26" height="4" rx="1" fill="#2dd4bf" opacity=".8"/>
    <rect x="40" y="47" width="6" height="8" rx="2" fill="#f59e0b"/>
    <path d="M18 27h34" stroke="#ccfbf1" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`),

  // Vernier caliper over a yellow tape measure.
  "measuring-inspection": svg(`
    <circle cx="66" cy="62" r="22" fill="url(#yellow)"/>
    <circle cx="66" cy="62" r="13" fill="#1f2937"/><circle cx="66" cy="62" r="6" fill="url(#steelV)"/>
    <rect x="38" y="76" width="30" height="7" fill="#facc15" stroke="#a16207" stroke-width="1"/>
    <rect x="8" y="22" width="76" height="10" rx="1.5" fill="url(#steelV)" stroke="#6b7480" stroke-width=".8"/>
    ${Array.from({ length: 14 }, (_, i) => `<path d="M${16 + i * 5} 22v${i % 2 ? 3 : 5}" stroke="#374151" stroke-width=".9"/>`).join("")}
    <path d="M10 32h8v26l-4 8-4-8z" fill="url(#steel)"/>
    <path d="M30 18h18v18H36v20l-3 7-3-7z" fill="url(#steel)" stroke="#6b7480" stroke-width=".8"/>`),

  // Combination spanner crossed with a claw hammer (wooden handle).
  "hand-tools": svg(`
    <g transform="rotate(-40 48 48)">
      <rect x="44" y="10" width="9" height="66" rx="4" fill="url(#wood)"/>
      <path d="M30 8h32a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H42q-6 0-10 5l-4-4q2-4 2-7z" fill="url(#dark)"/>
    </g>
    <g transform="rotate(42 48 48)">
      <rect x="44" y="20" width="8" height="52" rx="2" fill="url(#steel)"/>
      <path d="M48 6a12 12 0 1 1 0 24 12 12 0 0 1 0-24zm-4 6v12h8V12z" fill="url(#steel)" fill-rule="evenodd"/>
      <circle cx="48" cy="80" r="10" fill="url(#steel)"/><circle cx="48" cy="80" r="5" fill="#fff"/>
    </g>`),

  // Yellow safety helmet beside an orange traffic cone.
  "safety-supplies": svg(`
    <path d="M70 18l12 58H58z" fill="url(#orange)"/>
    <path d="M66.5 35h7l2 10h-11zM62.8 53h14.4l2 10H60.8z" fill="#fff"/>
    <rect x="54" y="74" width="34" height="7" rx="2" fill="#c2410c"/>
    <path d="M8 66a28 28 0 0 1 56 0z" fill="url(#yellow)"/>
    <path d="M30 40q6-4 12 0v26H30z" fill="#facc15" stroke="#ca8a04" stroke-width="1"/>
    <path d="M4 66h64v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#eab308" stroke="#a16207" stroke-width="1"/>
    <path d="M16 52q8-14 20-16" stroke="#fef9c3" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`),

  // Blue bench vice with a red G-clamp in front.
  "clamping-workholding": svg(`
    <rect x="14" y="68" width="56" height="12" rx="2" fill="url(#blue)"/>
    <path d="M20 30h20v38H20zM46 36h18v32H46z" fill="url(#blue)"/>
    <rect x="18" y="26" width="24" height="7" fill="url(#steelV)"/><rect x="44" y="32" width="22" height="7" fill="url(#steelV)"/>
    <rect x="64" y="48" width="26" height="5" rx="2" fill="url(#steelV)"/><rect x="86" y="42" width="4" height="17" rx="2" fill="url(#steelV)"/>
    <path d="M10 46a16 16 0 0 1 16-16h6v8h-6a8 8 0 0 0-8 8v24a8 8 0 0 0 8 8h6v8h-6a16 16 0 0 1-16-16z" fill="url(#red)"/>
    <rect x="28" y="62" width="4" height="20" fill="url(#steel)"/><rect x="24" y="80" width="12" height="4" rx="2" fill="url(#dark)"/>`),

  // Cut-off wheel with label ring, plus a flap disc behind.
  abrasives: svg(`
    <circle cx="64" cy="40" r="24" fill="#a16207"/>
    ${Array.from({ length: 16 }, (_, i) => `<path d="M64 40l${(24 * Math.cos((i * Math.PI) / 8)).toFixed(1)} ${(24 * Math.sin((i * Math.PI) / 8)).toFixed(1)}" stroke="#713f12" stroke-width="1.2"/>`).join("")}
    <circle cx="64" cy="40" r="8" fill="#1f2937"/>
    <circle cx="38" cy="56" r="30" fill="url(#dark)"/>
    <circle cx="38" cy="56" r="18" fill="url(#blue)"/>
    <circle cx="38" cy="56" r="11" fill="#f59e0b"/>
    <circle cx="38" cy="56" r="5" fill="url(#steelV)"/>
    <path d="M14 44a28 28 0 0 1 16-14" stroke="#9ca3af" stroke-width="2" fill="none" opacity=".7"/>`),

  // Auto-darkening welding helmet with sparks and an electrode.
  welding: svg(`
    <circle cx="74" cy="72" r="16" fill="url(#glow)"/>
    <path d="M66 64l-10-6M78 62l6-9M82 74l10 1M70 80l-6 8" stroke="#f59e0b" stroke-width="2" stroke-linecap="round"/>
    <path d="M14 30q2-20 28-20t28 20l-3 36q-2 12-25 14-23-2-25-14z" fill="url(#dark)"/>
    <rect x="24" y="30" width="36" height="20" rx="3" fill="#0f172a" stroke="#475569" stroke-width="2"/>
    <rect x="28" y="34" width="28" height="12" rx="2" fill="#16a34a" opacity=".85"/>
    <path d="M30 36h10" stroke="#bbf7d0" stroke-width="2" stroke-linecap="round"/>
    <path d="M72 70L88 20" stroke="url(#steel)" stroke-width="4" stroke-linecap="round"/>`),

  // Coil of red house wire beside a modular switch box.
  electricals: svg(`
    <circle cx="36" cy="54" r="28" fill="#dc2626"/>
    ${[24, 19, 14].map((r) => `<circle cx="36" cy="54" r="${r}" fill="none" stroke="#7f1d1d" stroke-width="1.5"/>`).join("")}
    <circle cx="36" cy="54" r="10" fill="#f1f5f9"/>
    <path d="M18 40q10-8 22-8" stroke="#fca5a5" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M62 54q10 0 12 10" stroke="#dc2626" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="60" y="14" width="30" height="36" rx="4" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
    <rect x="65" y="20" width="9" height="24" rx="2" fill="#e2e8f0" stroke="#94a3b8"/><rect x="76" y="20" width="9" height="24" rx="2" fill="#e2e8f0" stroke="#94a3b8"/>
    <rect x="66.5" y="22" width="6" height="9" rx="1" fill="#2563eb"/><rect x="77.5" y="33" width="6" height="9" rx="1" fill="#2563eb"/>`),

  // TS Express: bold "X" mark with speed lines (Tools Solutions' express service).
  "ts-express": svg(`
    <path d="M6 34h22M2 46h22M8 58h18" stroke="#93c5fd" stroke-width="5" stroke-linecap="round"/>
    <path d="M34 16h18l10 18 10-18h18L71 46l19 34H72L62 61 52 80H34l19-34z" fill="url(#blue)"/>
    <path d="M62 61l10 19h18L71 46z" fill="url(#orange)"/>
    <path d="M38 20h12" stroke="#bfdbfe" stroke-width="3" stroke-linecap="round" opacity=".8"/>`),

  // Air compressor tank on wheels with a pressure gauge, plus a blow gun.
  pneumatics: svg(`
    <rect x="10" y="36" width="62" height="30" rx="15" fill="url(#blue)"/>
    <path d="M22 41h38" stroke="#bfdbfe" stroke-width="3" stroke-linecap="round" opacity=".7"/>
    <rect x="28" y="20" width="26" height="16" rx="3" fill="url(#dark)"/>
    <circle cx="62" cy="26" r="8" fill="#f8fafc" stroke="#475569" stroke-width="2"/><path d="M62 26l4-4" stroke="#dc2626" stroke-width="1.8"/>
    <circle cx="20" cy="74" r="8" fill="url(#dark)"/><circle cx="20" cy="74" r="3" fill="#9ca3af"/>
    <rect x="58" y="66" width="5" height="14" fill="url(#dark)"/>
    <path d="M72 50q14 0 14 14v8" stroke="#f59e0b" stroke-width="3" fill="none"/>
    <path d="M78 72h14l-2 8h-6v6h-6z" fill="url(#red)"/><rect x="90" y="70" width="5" height="3" fill="url(#steel)"/>`),
};
