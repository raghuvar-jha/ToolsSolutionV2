"""
pnpm images:cutout — transparent product photos (SPEC §5.5).

Cuts the product out of every source photo with rembg and writes an 800×800 WebP with an alpha
channel, the product trimmed to its edges and centred with an even margin:

- /images/products/shared/{key}.webp  from the Wikimedia Commons originals that `pnpm images:photos`
                                      caches in node_modules/.cache/ts-photos (scripts/art/product-photos.json)
- /images/products/ts/{key}.webp      from the client's own listing photos in scripts/art/ts-photos/

rembg is not a project dependency. Install it once in a virtualenv and point TS_REMBG_PYTHON at it:

    python3 -m venv ~/.venvs/rembg && ~/.venvs/rembg/bin/pip install "rembg[cpu]" pillow
    TS_REMBG_PYTHON=~/.venvs/rembg/bin/python pnpm images:cutout

Pass keys to redo only those, e.g. `pnpm images:cutout -- bosch-gws600 annular-cutter`.
"""

import io
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageFilter
from rembg import new_session, remove

ROOT = Path(__file__).resolve().parent.parent
PUB = ROOT / "public" / "images" / "products"
CACHE = ROOT / "node_modules" / ".cache" / "ts-photos"
SIZE = 800
MARGIN = 0.07  # of the square, on every side
MODEL = "isnet-general-use"
MAX_BYTES = 80 * 1024
# Photos the default model gets wrong (dark backgrounds, thin parts, a tool layout), checked by eye.
MODEL_FOR = {"bosch-gsb600": "u2net", "clamping-stud": "u2net", "taparia": "u2net", "welding-machine": "silueta"}


def commons_slug(title: str) -> str:
    """Same cache file name scripts/images-photos.ts uses."""
    return re.sub(r"[^a-z0-9]+", "-", title, flags=re.I).lower()


def sources() -> list[tuple[str, Path, Path]]:
    out: list[tuple[str, Path, Path]] = []
    photos = json.loads((ROOT / "scripts" / "art" / "product-photos.json").read_text())
    for key, title in photos.items():
        out.append((key, CACHE / f"{commons_slug(title)}.bin", PUB / "shared" / f"{key}.webp"))
    for f in sorted((ROOT / "scripts" / "art" / "ts-photos").iterdir()):
        if f.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}:
            out.append((f.stem, f, PUB / "ts" / f"{f.stem}.webp"))
    return out


def cutout(session, data: bytes) -> Image.Image:
    src = Image.open(io.BytesIO(data)).convert("RGB")
    # Small listing thumbnails segment better after a clean upscale.
    if max(src.size) < 900:
        scale = 900 / max(src.size)
        src = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
    cut = remove(src, session=session, post_process_mask=True).convert("RGBA")
    alpha = cut.getchannel("A")
    # Drop faint halo pixels, then trim to the product.
    alpha = alpha.point(lambda a: 0 if a < 24 else a)
    cut.putalpha(alpha)
    box = alpha.getbbox()
    if not box:
        raise RuntimeError("nothing left after background removal")
    cut = cut.crop(box)
    inner = round(SIZE * (1 - 2 * MARGIN))
    scale = inner / max(cut.size)
    cut = cut.resize((max(1, round(cut.width * scale)), max(1, round(cut.height * scale))), Image.LANCZOS)
    if scale > 1:
        cut = cut.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    canvas.alpha_composite(cut, ((SIZE - cut.width) // 2, (SIZE - cut.height) // 2))
    return canvas


def main() -> None:
    only = set(a for a in sys.argv[1:] if a != "--")
    sessions: dict = {}
    failed = 0
    for key, src, dest in sources():
        if only and key not in only:
            continue
        if not src.exists():
            print(f"✗ {key}: source missing ({src.relative_to(ROOT)}); run pnpm images:photos first")
            failed += 1
            continue
        model = MODEL_FOR.get(key, MODEL)
        if model not in sessions:
            sessions[model] = new_session(model)
        img = cutout(sessions[model], src.read_bytes())
        dest.parent.mkdir(parents=True, exist_ok=True)
        # DESIGN.md "Product images": at most 80 KB.
        for quality in (88, 80, 72, 64, 56, 48, 40):
            img.save(dest, "WEBP", quality=quality, method=6, exact=False)
            if dest.stat().st_size <= MAX_BYTES:
                break
        print(f"✓ {dest.relative_to(ROOT / 'public')}  {dest.stat().st_size // 1024} KB")
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
