import { chromium, type Browser } from "@playwright/test";

/**
 * Image conversion through Playwright's Chromium (sharp's native build is disabled in this repo).
 * `toWebp` draws any browser-decodable image (SVG, PNG, JPEG, WebP, AVIF) into a w×h canvas,
 * `contain` (centred, padded) or `cover`, on transparent or a solid background, and returns WebP (or PNG) bytes.
 */
export async function withRaster<T>(fn: (r: { toWebp: (src: Buffer, mime: string, o: RasterOptions) => Promise<Buffer> }) => Promise<T>): Promise<T> {
  const browser: Browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent("<!doctype html><title>raster</title>");
    const toWebp = async (src: Buffer, mime: string, o: RasterOptions) => {
      const b64 = await page.evaluate(
        async ({ data, o }) => {
          const img = new Image();
          img.src = data;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = o.width;
          c.height = o.height;
          const ctx = c.getContext("2d")!;
          if (o.background) {
            ctx.fillStyle = o.background;
            ctx.fillRect(0, 0, c.width, c.height);
          }
          const iw0 = img.naturalWidth || o.width;
          const ih0 = img.naturalHeight || o.height;
          // fill: crop to cover when the photo is close to the frame's shape (≤ 1.35× off), otherwise contain over a blur.
          const off = iw0 / ih0 / (o.width / o.height);
          const coverIt = o.fit === "fill" && Math.max(off, 1 / off) <= 1.35;
          if (o.blurFill && !coverIt) {
            // Fill the frame with a blurred, enlarged copy of the photo, so the sharp contained photo never sits on bars.
            const cs = Math.max(o.width / iw0, o.height / ih0) * 1.5;
            ctx.filter = "blur(36px) brightness(1.04) saturate(1.05)";
            ctx.drawImage(img, (o.width - iw0 * cs) / 2, (o.height - ih0 * cs) / 2, iw0 * cs, ih0 * cs);
            ctx.filter = "none";
          }
          const iw = img.naturalWidth || o.width;
          const ih = img.naturalHeight || o.height;
          const pad = o.fit === "cover" || coverIt ? 0 : (o.padding ?? 0);
          const scale = o.fit === "cover" || coverIt ? Math.max(o.width / iw, o.height / ih) : Math.min((o.width - 2 * pad) / iw, (o.height - 2 * pad) / ih);
          const w = iw * scale;
          const h = ih * scale;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, (o.width - w) / 2, (o.height - h) / 2, w, h);
          return c.toDataURL(o.type ?? "image/webp", o.quality ?? 0.86).split(",")[1]!;
        },
        { data: `data:${mime};base64,${src.toString("base64")}`, o },
      );
      return Buffer.from(b64, "base64");
    };
    return await fn({ toWebp });
  } finally {
    await browser.close();
  }
}

export type RasterOptions = { width: number; height: number; fit: "contain" | "cover" | "fill"; padding?: number; background?: string; quality?: number; type?: "image/webp" | "image/png"; blurFill?: boolean };
