/** SPEC §5.3: 24 brands. Partners (isPartner) feed the home "Our Partners" section. */
export const brands = [
  { slug: "bosch", name: "Bosch", code: "BOS", isPartner: true },
  { slug: "dewalt", name: "Dewalt", code: "DEW", isPartner: true },
  { slug: "makita", name: "Makita", code: "MAK", isPartner: false },
  { slug: "stanley", name: "Stanley", code: "STA", isPartner: false },
  { slug: "black-decker", name: "Black+Decker", code: "BLD", isPartner: false },
  { slug: "magicut", name: "Magicut", code: "MAG", isPartner: true },
  { slug: "kpt", name: "KPT", code: "KPT", isPartner: true },
  { slug: "xps", name: "XPS", code: "XPS", isPartner: true },
  { slug: "insize", name: "Insize", code: "INS", isPartner: true },
  { slug: "mitutoyo", name: "Mitutoyo", code: "MIT", isPartner: false },
  { slug: "yamayo", name: "Yamayo", code: "YAM", isPartner: false },
  { slug: "taparia", name: "Taparia", code: "TAP", isPartner: false },
  { slug: "eastman", name: "Eastman", code: "EAS", isPartner: false },
  { slug: "jhalani", name: "Jhalani", code: "JHA", isPartner: false },
  { slug: "karam", name: "Karam", code: "KAR", isPartner: false },
  { slug: "udyogi", name: "Udyogi", code: "UDY", isPartner: false },
  { slug: "3m", name: "3M", code: "3MI", isPartner: false },
  { slug: "venus", name: "Venus", code: "VEN", isPartner: false },
  { slug: "norton", name: "Norton", code: "NOR", isPartner: false },
  { slug: "cumi", name: "Cumi", code: "CUM", isPartner: false },
  { slug: "ador", name: "Ador", code: "ADO", isPartner: false },
  { slug: "esab", name: "Esab", code: "ESA", isPartner: false },
  { slug: "polycab", name: "Polycab", code: "POL", isPartner: false },
  { slug: "ingco", name: "Ingco", code: "ING", isPartner: false },
] as const;

export type BrandSlug = (typeof brands)[number]["slug"];

export const brandLogoUrl = (slug: BrandSlug) => `/images/brands/${slug}.png`;
