import { SectionHeader } from "@/components/ui/SectionHeader";
import { getCertificates } from "@/lib/queries/home";

import { CertificatesCarousel } from "./CertificatesCarousel";

/**
 * DESIGN.md §1 #13 / §5.13: "Certifications" below CustomerReviews. A plain section header and a
 * scrollable row of the certificate images; clicking one opens it full size.
 */
export async function Certifications() {
  const certificates = await getCertificates();
  if (certificates.length === 0) return null;
  return (
    <section data-section="certifications" aria-labelledby="certifications-title" className="mx-auto w-full max-w-[1440px] px-4 pb-12">
      <SectionHeader id="certifications-title" title="Certifications" />
      <CertificatesCarousel certificates={certificates} />
    </section>
  );
}
