import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";

import { contentTypeFor, isDev, resolveRef } from "../../refs";

/** Dev only: streams a reference screenshot from docs/design. */
export async function GET(_req: Request, ctx: RouteContext<"/dev/compare/ref/[file]">) {
  if (!isDev) return new Response("Not Found", { status: 404 });

  const { file } = await ctx.params;
  const full = resolveRef(decodeURIComponent(file));
  if (!full) return new Response("Invalid reference name", { status: 400 });

  const info = await stat(full).catch(() => null);
  if (!info?.isFile()) return new Response("Reference not found", { status: 404 });

  const body = Readable.toWeb(createReadStream(full)) as ReadableStream<Uint8Array>;
  return new Response(body, {
    headers: {
      "Content-Type": contentTypeFor(full),
      "Content-Length": String(info.size),
      "Cache-Control": "no-store",
    },
  });
}
