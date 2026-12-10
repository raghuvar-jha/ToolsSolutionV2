/**
 * DESIGN.md §11: the error-page hero art. Same composition as 36-404.png (a forklift carrying a crate
 * that shows the status, over faded warehouse racking), drawn as an original SVG in theme tokens.
 */
export function ForkliftIllustration({ code, caption }: { code: string; caption: string }) {
  return (
    <div className="relative">
      {/* Warehouse racking: token-coloured uprights and shelves, faded top and bottom. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-[5%] h-[72%] opacity-70 [background-image:repeating-linear-gradient(90deg,var(--color-line)_0_6px,transparent_6px_118px),repeating-linear-gradient(0deg,var(--color-line)_0_5px,transparent_5px_68px)] [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_65%,transparent)]"
      />
      <svg
        viewBox="0 0 620 360"
        width={640}
        height={372}
        role="img"
        aria-label={`${code} ${caption.toLowerCase()}`}
        className="relative mx-auto h-auto w-full max-w-[640px] font-sans"
      >
        <ellipse cx="320" cy="334" rx="250" ry="9" className="fill-ink-900 opacity-10" />

        {/* Overhead guard */}
        <rect x="128" y="60" width="9" height="150" className="fill-ink-900" />
        <polygon points="290,60 299,60 330,192 321,192" className="fill-ink-900" />
        <rect x="118" y="52" width="190" height="10" rx="3" className="fill-ink-900" />

        {/* Seat and steering */}
        <path d="M168 184V140q0-12 12-12h16q8 0 8 10v46z" className="fill-brand-950" />
        <rect x="158" y="170" width="62" height="14" rx="6" className="fill-brand-950" />
        <path d="M262 184l20-44" className="stroke-ink-900" strokeWidth="5" strokeLinecap="round" />
        <ellipse cx="284" cy="137" rx="17" ry="5" transform="rotate(-18 284 137)" className="fill-none stroke-ink-900" strokeWidth="4" />

        {/* Body and counterweight */}
        <path d="M70 300v-68q0-26 26-26h54l26-24h124q16 0 22 14l34 104z" className="fill-brand-800" />
        <rect x="70" y="246" width="268" height="6" className="fill-brand-600" />
        <rect x="70" y="214" width="40" height="22" rx="4" className="fill-brand-900" />

        {/* Wheels */}
        <circle cx="135" cy="296" r="36" className="fill-ink-900" />
        <circle cx="135" cy="296" r="22" className="fill-ink-600" />
        <circle cx="135" cy="296" r="15" className="fill-line" />
        <circle cx="135" cy="296" r="5" className="fill-ink-500" />
        <circle cx="300" cy="292" r="40" className="fill-ink-900" />
        <circle cx="300" cy="292" r="25" className="fill-ink-600" />
        <circle cx="300" cy="292" r="17" className="fill-line" />
        <circle cx="300" cy="292" r="5" className="fill-ink-500" />

        {/* Mast, hydraulics and hazard plate */}
        <rect x="352" y="120" width="8" height="200" className="fill-ink-500" />
        <rect x="360" y="34" width="14" height="290" rx="2" className="fill-ink-700" />
        <rect x="378" y="34" width="14" height="290" rx="2" className="fill-ink-700" />
        <rect x="360" y="34" width="32" height="10" className="fill-ink-900" />
        <rect x="392" y="160" width="10" height="150" className="fill-new-badge" />
        {[166, 190, 214, 238, 262, 286].map((y) => (
          <path key={y} d={`M392 ${y}l10 -8v10l-10 8z`} className="fill-ink-900" />
        ))}

        {/* Carriage and forks */}
        <rect x="402" y="150" width="8" height="170" className="fill-ink-900" />
        <rect x="402" y="312" width="172" height="8" rx="2" className="fill-ink-900" />

        {/* Crate */}
        <rect x="414" y="148" width="156" height="164" rx="4" className="fill-tile-3 stroke-tag-fg/40" strokeWidth="2" />
        <path d="M415 172h154" className="stroke-tag-fg/30" strokeWidth="2" />
        <rect x="480" y="149" width="24" height="23" className="fill-tag-fg/25" />
        <text x="492" y="250" textAnchor="middle" className="fill-brand-900 text-[60px] font-bold">
          {code}
        </text>
        <text x="492" y="282" textAnchor="middle" className="fill-tag-fg text-[11px] font-medium tracking-[3px]">
          {caption}
        </text>
      </svg>
    </div>
  );
}
