/**
 * SPEC §5.1: Magicut dealer ×2 and XPS dealer. Replace titles, dates and scans with the
 * client's actual certificates before launch.
 */
export const certificates = [
  {
    id: "cert-magicut-dealer",
    title: "Authorised Dealer: Annular Cutters & Magnetic Drills",
    issuer: "Magicut",
    imageUrl: "/images/certificates/magicut-dealer.webp",
    validFrom: new Date("2026-04-01"),
    validTo: new Date("2027-03-31"),
    position: 1,
  },
  {
    id: "cert-magicut-channel-partner",
    title: "Authorised Channel Partner: Noida & NCR",
    issuer: "Magicut",
    imageUrl: "/images/certificates/magicut-channel-partner.webp",
    validFrom: new Date("2026-01-01"),
    validTo: new Date("2026-12-31"),
    position: 2,
  },
  {
    id: "cert-xps-dealer",
    title: "Authorised Dealer: Cutting Tools",
    issuer: "XPS",
    imageUrl: "/images/certificates/xps-dealer.webp",
    validFrom: new Date("2026-04-01"),
    validTo: new Date("2027-03-31"),
    position: 3,
  },
];
