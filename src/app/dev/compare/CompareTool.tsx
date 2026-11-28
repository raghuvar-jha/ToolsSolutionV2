"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { WIDTHS, type CompareState } from "./config";

/** Reference screenshots are measured against a 1440px CSS viewport (DESIGN.md). */
const REF_VIEWPORT = 1440;
const OVERLAY_ID = "__dev-compare-overlay";

type Natural = { width: number; height: number } | null;
type Anchor = { found: boolean; top: number; left: number } | null;

/** Wide captures are assumed to span the 1440 viewport; narrow crops are assumed DPR 1. */
function autoDpr(natural: Natural): number {
  if (!natural || natural.width < REF_VIEWPORT) return 1;
  return natural.width / REF_VIEWPORT;
}

function toQuery(s: CompareState): string {
  const q = new URLSearchParams();
  if (s.ref) q.set("ref", s.ref);
  if (s.section) q.set("section", s.section);
  q.set("opacity", String(s.opacity));
  if (s.blend !== "normal") q.set("blend", s.blend);
  if (s.x) q.set("x", String(s.x));
  if (s.y) q.set("y", String(s.y));
  if (s.w !== 1440) q.set("w", String(s.w));
  if (s.dpr !== undefined) q.set("dpr", String(s.dpr));
  return q.toString();
}

const toInt = (v: string) => (Number.isFinite(Number.parseInt(v, 10)) ? Number.parseInt(v, 10) : 0);

export function CompareTool({ refs, initial }: { refs: string[]; initial: CompareState }) {
  const [state, setState] = useState<CompareState>(initial);
  const [visible, setVisible] = useState(true);
  const [loaded, setLoaded] = useState<{ ref: string; size: NonNullable<Natural> } | null>(null);
  const [anchor, setAnchor] = useState<Anchor>(null);
  const [frameLoads, setFrameLoads] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);

  const set = useCallback(<K extends keyof CompareState>(key: K, value: CompareState[K]) => {
    setState((s) => ({ ...s, [key]: value }));
  }, []);

  // Keep the URL shareable without triggering a server round trip.
  useEffect(() => {
    const qs = toQuery(state);
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [state]);

  // Read the reference's intrinsic size (drives the auto DPR).
  useEffect(() => {
    if (!state.ref) return;
    const ref = state.ref;
    const img = new Image();
    img.onload = () => setLoaded({ ref, size: { width: img.naturalWidth, height: img.naturalHeight } });
    img.src = `/dev/compare/ref/${encodeURIComponent(ref)}`;
    return () => {
      img.onload = null;
    };
  }, [state.ref]);
  const natural: Natural = loaded?.ref === state.ref ? loaded.size : null;

  const dpr = state.dpr ?? autoDpr(natural);

  // Inject the overlay into the iframe's document and keep it pinned to the section.
  useEffect(() => {
    const doc = frameRef.current?.contentDocument;
    const win = frameRef.current?.contentWindow;
    if (!doc?.body || !win) return;

    // Hide the frame's scrollbar so the layout width is exactly the chosen width.
    if (!doc.getElementById(`${OVERLAY_ID}-style`)) {
      const style = doc.createElement("style");
      style.id = `${OVERLAY_ID}-style`;
      style.textContent = "html { scrollbar-width: none; } html::-webkit-scrollbar { display: none; }";
      doc.head.appendChild(style);
    }

    // A full-width, overflow-clipped wrapper keeps a wide reference from adding horizontal
    // scroll to narrow frames. Opacity and blending sit on the wrapper so the blend is
    // computed against the page rather than inside an isolated group.
    let wrapper = doc.getElementById(OVERLAY_ID) as HTMLDivElement | null;
    if (!wrapper) {
      wrapper = doc.createElement("div");
      wrapper.id = OVERLAY_ID;
      wrapper.setAttribute("aria-hidden", "true");
      Object.assign(wrapper.style, {
        position: "absolute",
        left: "0",
        right: "0",
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: "2147483647",
      } satisfies Partial<CSSStyleDeclaration>);
      const img = doc.createElement("img");
      img.alt = "";
      Object.assign(img.style, {
        position: "relative",
        display: "block",
        maxWidth: "none",
        height: "auto",
        margin: "0",
      } satisfies Partial<CSSStyleDeclaration>);
      wrapper.appendChild(img);
      doc.body.appendChild(wrapper);
    }
    const overlay = wrapper;
    const img = wrapper.firstElementChild as HTMLImageElement;

    const src = state.ref ? `/dev/compare/ref/${encodeURIComponent(state.ref)}` : "";
    if (img.getAttribute("src") !== src) {
      if (src) img.setAttribute("src", src);
      else img.removeAttribute("src");
    }
    overlay.style.display = visible && src ? "block" : "none";
    overlay.style.opacity = String(state.opacity / 100);
    overlay.style.mixBlendMode = state.blend;
    img.style.width = natural ? `${natural.width / dpr}px` : "auto";

    let frame = 0;
    const position = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const el = state.section
          ? doc.querySelector<HTMLElement>(`[data-section="${CSS.escape(state.section)}"]`)
          : null;
        const rect = el?.getBoundingClientRect();
        const top = rect ? rect.top + win.scrollY : 0;
        const left = rect ? rect.left + win.scrollX : 0;
        overlay.style.top = `${top + state.y}px`;
        img.style.left = `${left + state.x}px`;
        setAnchor((a) =>
          a && a.found === !!el && a.top === top && a.left === left
            ? a
            : { found: !!el, top, left },
        );
      });
    };
    position();

    // Re-pin on layout changes (HMR, fonts, images loading, lazy sections).
    const resize = new ResizeObserver(position);
    resize.observe(doc.documentElement);
    const mutations = new MutationObserver((records) => {
      if (records.some((r) => !overlay.contains(r.target))) position();
    });
    mutations.observe(doc.body, { childList: true, subtree: true, attributes: true });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutations.disconnect();
    };
  }, [frameLoads, state, visible, natural, dpr]);

  // Scroll the frame to the section when it loads or the section changes.
  const sectionFound = anchor?.found ?? false;
  const anchorTop = anchor?.top ?? 0;
  useEffect(() => {
    if (sectionFound) frameRef.current?.contentWindow?.scrollTo({ top: anchorTop });
    // Only on load / section change, not on every re-pin.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frameLoads, state.section, sectionFound]);

  const status = !state.ref
    ? "Pick a reference"
    : !state.section
      ? "Anchored to page top"
      : anchor && !anchor.found
        ? `No [data-section="${state.section}"] on the page`
        : `Anchored to [data-section="${state.section}"]`;

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <div
        role="toolbar"
        aria-label="Compare controls"
        className="fixed inset-x-0 top-0 z-50 flex h-12 items-center gap-4 overflow-x-auto border-b border-line bg-white px-4 text-[13px] text-ink-700 shadow-rail"
      >
        <label className="flex shrink-0 items-center gap-2">
          <span className="font-medium">Ref</span>
          <select
            value={state.ref}
            onChange={(e) => set("ref", e.target.value)}
            className="h-8 rounded-sm border border-line bg-white px-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <option value="">—</option>
            {refs.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </label>

        <label className="flex shrink-0 items-center gap-2">
          <span className="font-medium">Section</span>
          <input
            type="text"
            value={state.section}
            placeholder="bestsellers"
            onChange={(e) => set("section", e.target.value.trim())}
            className="h-8 w-36 rounded-sm border border-line px-2 placeholder:text-ink-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          />
        </label>

        <label className="flex shrink-0 items-center gap-2">
          <span className="font-medium">Opacity</span>
          <input
            type="range"
            min={0}
            max={100}
            value={state.opacity}
            onChange={(e) => set("opacity", toInt(e.target.value))}
            className="w-28 accent-brand-600"
          />
          <span className="w-8 tabular-nums">{state.opacity}</span>
        </label>

        <label className="flex shrink-0 items-center gap-2">
          <input
            type="checkbox"
            checked={state.blend === "difference"}
            onChange={(e) => set("blend", e.target.checked ? "difference" : "normal")}
            className="accent-brand-600"
          />
          <span className="font-medium">Difference</span>
        </label>

        <label className="flex shrink-0 items-center gap-2">
          <input
            type="checkbox"
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
            className="accent-brand-600"
          />
          <span className="font-medium">Show</span>
        </label>

        <div className="flex shrink-0 items-center gap-2">
          {(["x", "y"] as const).map((axis) => (
            <label key={axis} className="flex items-center gap-1">
              <span className="font-medium uppercase">{axis}</span>
              <input
                type="number"
                step={1}
                value={state[axis]}
                onChange={(e) => set(axis, toInt(e.target.value))}
                className="h-8 w-16 rounded-sm border border-line px-2 tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              />
            </label>
          ))}
        </div>

        <label className="flex shrink-0 items-center gap-1" title="Device pixel ratio of the reference capture">
          <span className="font-medium">DPR</span>
          <input
            type="number"
            step={0.01}
            min={0.25}
            value={state.dpr ?? ""}
            placeholder={autoDpr(natural).toFixed(3)}
            onChange={(e) => {
              const n = Number.parseFloat(e.target.value);
              set("dpr", Number.isFinite(n) && n > 0 ? n : undefined);
            }}
            className="h-8 w-20 rounded-sm border border-line px-2 tabular-nums placeholder:text-ink-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          />
        </label>

        <div role="radiogroup" aria-label="Frame width" className="flex shrink-0 overflow-hidden rounded-sm border border-line">
          {WIDTHS.map((w) => (
            <button
              key={w}
              type="button"
              role="radio"
              aria-checked={state.w === w}
              onClick={() => set("w", w)}
              className={`h-8 px-3 tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500 ${
                state.w === w ? "bg-brand-600 text-white" : "bg-white hover:bg-brand-50"
              }`}
            >
              {w}
            </button>
          ))}
        </div>

        <span className="ml-auto shrink-0 text-ink-500" aria-live="polite">
          {status}
          {natural && ` · ${natural.width}×${natural.height} @${dpr.toFixed(3)}x`}
        </span>
      </div>

      <div className="mt-12 flex flex-1 justify-center overflow-x-auto">
        <iframe
          ref={frameRef}
          src="/"
          title="Home page preview"
          onLoad={() => setFrameLoads((n) => n + 1)}
          style={{ width: state.w }}
          className="h-[calc(100vh-3rem)] shrink-0 bg-white ring-1 ring-line"
        />
      </div>
    </div>
  );
}
