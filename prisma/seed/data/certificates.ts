/**
 * The client's dealer / distributor certificates (scans in src/lib/certificates/, converted to
 * /images/certificates/*.webp at 1600×1128 by `pnpm images:import`). Titles, issuers and validity
 * are copied from the certificates themselves. Shown by sections/Certifications (DESIGN.md §5.13).
 */
export const certificates = [
  {
    id: "cert-ultra-distributor",
    title: "Authorised Distributor: ULTRA range of products",
    issuer: "Ultra Tools India Pvt Ltd",
    imageUrl: "/images/certificates/ultra-distributor.webp",
    validFrom: new Date("2024-04-01"),
    validTo: new Date("2026-03-31"),
    position: 1,
  },
  {
    id: "cert-magicut-dealer",
    title: "Certificate of Dealership: MAGICUT range of products",
    issuer: "Magicut",
    imageUrl: "/images/certificates/magicut-dealer.webp",
    validFrom: new Date("2024-04-01"),
    validTo: new Date("2026-03-31"),
    position: 2,
  },
  {
    id: "cert-xps-dealer",
    title: "Authorized Dealer: XPS socket, hex products and industrial fasteners",
    issuer: "Xtra Precision Screws Pvt Ltd",
    imageUrl: "/images/certificates/xps-dealer.webp",
    validFrom: new Date("2025-04-01"),
    validTo: new Date("2026-03-31"),
    position: 3,
  },
];
