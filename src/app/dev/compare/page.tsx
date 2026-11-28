import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";

import { CompareTool } from "./CompareTool";
import { WIDTHS, type CompareState } from "./config";
import { isDev, listRefs } from "./refs";

export const metadata: Metadata = {
  title: "Compare · dev",
  robots: { index: false, follow: false },
};

const one = (v: unknown) => (Array.isArray(v) ? v[0] : v);

const paramsSchema = z.object({
  ref: z.preprocess(one, z.string().catch("")),
  section: z.preprocess(one, z.string().catch("")),
  opacity: z.preprocess(one, z.coerce.number().int().min(0).max(100).catch(50)),
  blend: z.preprocess(one, z.enum(["normal", "difference"]).catch("normal")),
  x: z.preprocess(one, z.coerce.number().int().catch(0)),
  y: z.preprocess(one, z.coerce.number().int().catch(0)),
  w: z.preprocess(
    one,
    z.coerce
      .number()
      .refine((n): n is (typeof WIDTHS)[number] => (WIDTHS as readonly number[]).includes(n))
      .catch(1440),
  ),
  dpr: z.preprocess(one, z.coerce.number().positive().max(8).optional().catch(undefined)),
});

async function CompareLoader({ searchParams }: PageProps<"/dev/compare">) {
  const [params, refs] = await Promise.all([searchParams, listRefs()]);
  const initial: CompareState = paramsSchema.parse(params);
  return <CompareTool refs={refs} initial={initial} />;
}

/** Dev-only overlay tool: reference screenshot vs the live home page (SPEC §8). */
export default function ComparePage(props: PageProps<"/dev/compare">) {
  if (!isDev) notFound();
  return (
    <Suspense>
      <CompareLoader {...props} />
    </Suspense>
  );
}
