"use client";

import { Search, SquareArrowUpLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { FallbackImage } from "@/components/ui/FallbackImage";
import { CategoryIcon } from "@/lib/category-icons";
import { formatINR } from "@/lib/format";
import type { SearchSuggestions } from "@/lib/queries/search";
import { highlightParts } from "@/lib/text";

const MIN_CHARS = 2;
const DEBOUNCE_MS = 150;

type Option = { id: string; href: string };

function Highlight({ text, query }: { text: string; query: string }) {
  return highlightParts(text, query).map((part, i) =>
    part.match ? (
      <mark key={i} className="bg-transparent font-bold text-ink-900">
        {part.text}
      </mark>
    ) : (
      <span key={i}>{part.text}</span>
    ),
  );
}

/**
 * DESIGN.md §5.2 item 3 + "Search suggest": the header search form with a combobox dropdown
 * (14-search-suggest.png). Typing ≥2 characters fetches /api/search/suggest after a 150ms
 * debounce (stale requests are aborted). ↑/↓ move through products → categories → brands,
 * Enter opens the active option (or submits to /search with none active), and Esc closes the dropdown.
 */
export function SearchBox({ className = "" }: { className?: string }) {
  const router = useRouter();
  const baseId = useId();
  const listboxId = `${baseId}-listbox`;
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [data, setData] = useState<SearchSuggestions | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const trimmed = query.trim();

  // Debounced fetch. Each keystroke cancels the pending timer and any in-flight request.
  useEffect(() => {
    if (trimmed.length < MIN_CHARS) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(trimmed)}`, { signal: controller.signal });
        if (!res.ok) return;
        setData((await res.json()) as SearchSuggestions);
        setActive(-1);
      } catch (err) {
        if ((err as Error).name !== "AbortError") setData(null);
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  const options = useMemo<Option[]>(() => {
    if (!data) return [];
    return [
      ...data.products.map((p) => ({ id: `${baseId}-p-${p.slug}`, href: `/p/${p.slug}` })),
      ...data.categories.map((c) => ({ id: `${baseId}-c-${c.slug}`, href: `/c/${c.slug}` })),
      ...data.brands.map((b) => ({ id: `${baseId}-b-${b.slug}`, href: `/brands/${b.slug}` })),
    ];
  }, [data, baseId]);

  const showPanel = open && trimmed.length >= MIN_CHARS && data !== null;
  const activeId = showPanel && active >= 0 ? options[active]?.id : undefined;

  // Keep the keyboard-active option visible when the panel scrolls.
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function go(href: string) {
    close();
    inputRef.current?.blur();
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault();
        if (!showPanel) {
          setOpen(true);
          return;
        }
        if (options.length === 0) return;
        const step = e.key === "ArrowDown" ? 1 : -1;
        // -1 (the input itself) sits between the last and first options.
        setActive((i) => {
          const next = i + step;
          if (next >= options.length) return -1;
          if (next < -1) return options.length - 1;
          return next;
        });
        return;
      }
      case "Enter": {
        const option = activeId ? options[active] : undefined;
        if (option) {
          e.preventDefault();
          go(option.href);
        }
        return; // otherwise the form submits to /search?q=
      }
      case "Escape":
        if (showPanel) {
          e.preventDefault(); // keep the text (type=search clears on Esc by default)
          close();
        }
        return;
    }
  }

  // Option rows keep focus in the input (mousedown) so the combobox stays the single tab stop.
  const optionProps = (index: number) => ({
    id: options[index]?.id,
    role: "option" as const,
    "aria-selected": index === active,
    tabIndex: -1,
    onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
    onMouseEnter: () => setActive(index),
    onClick: close,
  });

  const products = data?.products ?? [];
  const categories = data?.categories ?? [];
  const brands = data?.brands ?? [];
  const empty = products.length + categories.length + brands.length === 0;
  const catOffset = products.length;
  const brandOffset = products.length + categories.length;
  const resultSummary = data && !empty ? `${products.length} products, ${categories.length} categories, ${brands.length} brands` : "";

  return (
    <div
      className={`relative ${className}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <form action="/search" role="search" className="flex h-10">
        <input
          ref={inputRef}
          type="search"
          name="q"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
            if (e.target.value.trim().length < MIN_CHARS) setData(null);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Search Product, Category, Brand..."
          aria-label="Search products, categories and brands"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showPanel}
          aria-controls={listboxId}
          aria-activedescendant={activeId}
          autoComplete="off"
          enterKeyHint="search"
          maxLength={64}
          className="h-full min-w-0 flex-1 rounded-l-md border border-r-0 border-line-strong bg-white px-4 text-sm text-ink-900 placeholder:text-ink-500 focus:border-brand-500 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Search"
          className="flex h-full w-[60px] shrink-0 items-center justify-center rounded-r-md bg-brand-600 text-white hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
        >
          <Search aria-hidden size={20} />
        </button>
      </form>

      <p aria-live="polite" className="sr-only">
        {showPanel ? resultSummary || `No suggestions for ${trimmed}` : ""}
      </p>

      <div
        id={listboxId}
        role="listbox"
        aria-label="Search suggestions"
        hidden={!showPanel}
        className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-140px)] overflow-y-auto rounded-b-md bg-white px-8 pt-[23px] pb-5 shadow-card-hover"
      >
        {empty && (
          <p role="presentation" className="pb-1 text-[13px] leading-5 text-ink-500">
            No suggestions for “{trimmed}”. Press Enter to search all products.
          </p>
        )}

        {products.length > 0 && (
          <div role="group" aria-labelledby={`${baseId}-h-p`}>
            <p id={`${baseId}-h-p`} role="presentation" className="mb-[9px] text-xs leading-4 font-bold text-ink-400">
              Suggestions
            </p>
            {products.map((p, i) => (
              <div key={p.slug} role="none" className="relative -mx-2 flex items-center after:absolute after:inset-x-2 after:bottom-0 after:h-px after:bg-surface-muted last:after:hidden">
                <Link
                  href={`/p/${p.slug}`}
                  {...optionProps(i)}
                  className={`flex h-[39.4px] min-w-0 flex-1 items-center gap-[15px] rounded-sm pr-10 pl-2 text-[13px] leading-5 text-ink-700 ${i === active ? "bg-brand-50" : ""}`}
                >
                  <span className="min-w-0 flex-1 truncate">
                    <Highlight text={p.name} query={trimmed} />
                  </span>
                  <span className="shrink-0 text-ink-400">{formatINR(p.price)}</span>
                </Link>
                {/* Mouse shortcut (as on Moglix): put the product name in the box and keep typing. */}
                <button
                  type="button"
                  aria-hidden
                  tabIndex={-1}
                  title="Search for this"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setQuery(p.name);
                    setActive(-1);
                    inputRef.current?.focus();
                  }}
                  className="absolute right-[7px] flex size-6 items-center justify-center text-ink-400 hover:text-brand-600"
                >
                  <SquareArrowUpLeft aria-hidden size={16} strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        )}

        {categories.length > 0 && (
          <div role="group" aria-labelledby={`${baseId}-h-c`} className={products.length > 0 ? "mt-[13px]" : ""}>
            <p id={`${baseId}-h-c`} role="presentation" className="mb-[15px] text-xs leading-4 font-bold text-ink-400">
              Relevant Categories
            </p>
            <div role="none" className="grid gap-2.5 sm:grid-cols-3">
              {categories.map((c, i) => (
                <Link
                  key={c.slug}
                  href={`/c/${c.slug}`}
                  {...optionProps(catOffset + i)}
                  className={`flex h-12 min-w-0 items-center gap-2 rounded-md border pr-2 pl-[15px] text-[13px] leading-5 text-ink-700 ${catOffset + i === active ? "border-brand-500 bg-brand-50" : "border-surface-muted"}`}
                >
                  <span className="relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-sm">
                    <FallbackImage
                      src={c.imageUrl}
                      alt=""
                      fill
                      sizes="36px"
                      className="object-cover"
                      fallback={<CategoryIcon slug={c.iconSlug} aria-hidden size={22} strokeWidth={1.5} className="text-brand-700" />}
                    />
                  </span>
                  <span className="min-w-0 truncate">
                    <Highlight text={c.name} query={trimmed} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {brands.length > 0 && (
          <div
            role="group"
            aria-labelledby={`${baseId}-h-b`}
            className={products.length + categories.length > 0 ? "mt-[19.5px] border-t border-surface-muted pt-[12.6px]" : ""}
          >
            <p id={`${baseId}-h-b`} role="presentation" className="mb-[15px] text-xs leading-4 font-bold text-ink-400">
              Explore By Brands
            </p>
            <div role="none" className="flex flex-wrap gap-2.5">
              {brands.map((b, i) => (
                <Link
                  key={b.slug}
                  href={`/brands/${b.slug}`}
                  {...optionProps(brandOffset + i)}
                  className={`inline-flex h-[40.5px] items-center rounded-md border px-4 text-sm text-ink-700 ${brandOffset + i === active ? "border-brand-500 bg-brand-50" : "border-surface-muted"}`}
                >
                  <Highlight text={b.name} query={trimmed} />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
