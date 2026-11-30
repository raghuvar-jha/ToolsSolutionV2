import { ViewAllPill } from "./ViewAllPill";

/** DESIGN.md §5.7: section title (18/24 700 uppercase ink-700) with an optional VIEW ALL pill, 20px above content. */
export function SectionHeader({ title, viewAllHref, id }: { title: string; viewAllHref?: string; id?: string }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <h2 id={id} className="text-lg leading-6 font-bold text-ink-700 uppercase">
        {title}
      </h2>
      {viewAllHref && <ViewAllPill href={viewAllHref} />}
    </div>
  );
}
