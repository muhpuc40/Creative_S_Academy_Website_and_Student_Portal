"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { CoursePrice } from "@/components/site/course/CoursePrice";
import { ArrowUpRightIcon, ClockIcon, SearchIcon, TrashIcon, TrendingIcon } from "@/components/ui/Icons";
import { routes } from "@/config/site";
import { cn } from "@/lib/format";
import { clearList, pushToList, readList, STORAGE_KEYS } from "@/lib/storage";
import type { Category, CourseCard } from "@/types/api";

const MIN_CHARS = 2;
const DEBOUNCE_MS = 250;

type Props = {
  categories: Category[];
  autoFocus?: boolean;
  /** Called after the user picks something, presses Esc or clicks outside (closes the mobile search row). */
  onDone?: () => void;
  className?: string;
};

/**
 * Course search by title. Live results come from this site's /api/search (the cached course
 * list), so typing never reaches Laravel.
 * Empty input shows recent searches + categories. Typing shows live results.
 * Enter opens the full results page.
 */
export function SearchBox({ categories, autoFocus = false, onDone, className }: Props) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [q, setQ] = useState("");
  // autoFocus = opened on demand (mobile search row): start open
  const [open, setOpen] = useState(autoFocus);
  const [recent, setRecent] = useState<string[]>(() => (autoFocus ? readList(STORAGE_KEYS.recentSearches) : []));
  const [results, setResults] = useState<{ q: string; courses: CourseCard[]; total: number } | null>(null);
  const [active, setActive] = useState(-1);

  const term = q.trim();
  const searching = term.length >= MIN_CHARS;
  // waiting for the answer to the current text
  const loading = searching && results?.q !== term;

  // live search (debounced, previous request cancelled)
  useEffect(() => {
    if (!searching) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const res = await searchTitles(term, controller.signal);
      if (controller.signal.aborted) return;
      setResults({ q: term, courses: res?.data ?? [], total: res?.total ?? 0 });
      setActive(-1);
    }, DEBOUNCE_MS);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [term, searching]);

  // a click / tap outside closes it (and the mobile search row, through onDone)
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const target = e.target as Element;
      if (target.closest?.("[data-search-toggle]")) return; // the navbar's own open/close button
      if (!rootRef.current?.contains(target)) {
        setOpen(false);
        onDone?.();
      }
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open, onDone]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus(); // focusing also opens the dropdown (onFocus)
  }, [autoFocus]);

  const showOpen = () => {
    setRecent(readList(STORAGE_KEYS.recentSearches));
    setOpen(true);
  };

  const finish = (searchTerm?: string) => {
    if (searchTerm) setRecent(pushToList(STORAGE_KEYS.recentSearches, searchTerm));
    setOpen(false);
    inputRef.current?.blur();
    onDone?.();
  };

  const goToResults = (value: string) => {
    if (!value) return;
    finish(value);
    router.push(routes.search(value));
  };

  const shown = searching && results?.q === term ? results.courses : [];

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
      onDone?.();
    } else if (e.key === "ArrowDown" && shown.length) {
      e.preventDefault();
      setActive((i) => (i + 1) % shown.length);
    } else if (e.key === "ArrowUp" && shown.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? shown.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const picked = shown[active];
      if (picked) {
        finish(term);
        router.push(routes.course(picked));
      } else {
        goToResults(term);
      }
    }
  };

  return (
    // The outer box keeps the input's place in the navbar. The inner box is one card:
    // closed = a pill with the input; open = the same card grows down with the results inside.
    <div ref={rootRef} className={cn("relative h-11", className)}>
      <div
        className={cn(
          "absolute inset-x-0 top-0 z-10 overflow-hidden border transition-[border-radius,box-shadow]",
          open ? "rounded-2xl border-line bg-white shadow-2xl shadow-ink/15" : "rounded-[1.375rem] border-line bg-soft/60 hover:border-brand/30",
        )}
      >
        <div className="flex h-11 items-center gap-2 px-4">
          <SearchIcon className="size-4 shrink-0 text-muted" />
          <input
            ref={inputRef}
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              if (!open) showOpen();
            }}
            onFocus={showOpen}
            onKeyDown={onKeyDown}
            placeholder="Search courses"
            aria-label="Search courses"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            autoComplete="off"
            enterKeyHint="search"
            className="h-full w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {loading && <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-brand/30 border-t-brand" aria-hidden />}
        </div>

        {open && <div className="mx-4 border-t border-line" aria-hidden />}
        {open && (
          <div id={listId} className="scrollbar-slim max-h-[70vh] overflow-y-auto">
            {searching ? (
              <SearchResults
                term={term}
                courses={shown}
                total={results?.q === term ? results.total : 0}
                loading={loading}
                active={active}
                onPick={() => finish(term)}
                onSeeAll={() => goToResults(term)}
              />
            ) : (
              <EmptyState
                recent={recent}
                categories={categories}
                onRecent={(value) => {
                  setQ(value);
                  inputRef.current?.focus();
                }}
                onClearRecent={() => {
                  clearList(STORAGE_KEYS.recentSearches);
                  setRecent([]);
                }}
                onPick={() => finish()}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function SearchResults(props: {
  term: string;
  courses: CourseCard[];
  total: number;
  loading: boolean;
  active: number;
  onPick: () => void;
  onSeeAll: () => void;
}) {
  const { term, courses, total, loading, active, onPick, onSeeAll } = props;

  if (loading && courses.length === 0) {
    return <p className="px-5 py-8 text-center text-sm text-muted">Searching…</p>;
  }
  if (courses.length === 0) {
    return <p className="px-5 py-8 text-center text-sm text-muted">No courses found for “{term}”.</p>;
  }

  return (
    <div className="py-2">
      <p className="px-5 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-muted">Courses</p>
      <ul role="listbox">
        {courses.map((course, i) => (
          <li key={course.id} role="option" aria-selected={i === active}>
            <Link
              href={routes.course(course)}
              onClick={onPick}
              className={cn("flex items-center gap-3 px-5 py-2.5 transition hover:bg-soft", i === active && "bg-soft")}
            >
              <span className="bg-brand-gradient relative aspect-video w-16 shrink-0 overflow-hidden rounded-md">
                {course.thumbnail && <Image src={course.thumbnail} alt="" fill sizes="64px" className="object-cover" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{course.title}</span>
                {course.category && <span className="block truncate text-xs text-muted">{course.category.name}</span>}
              </span>
              <CoursePrice price={course.price} className="shrink-0 [&>span:first-child]:text-sm" />
            </Link>
          </li>
        ))}
      </ul>
      {total > courses.length && (
        <button type="button" onClick={onSeeAll} className="mt-1 w-full border-t border-line px-5 py-3 text-left text-sm font-semibold text-brand hover:bg-soft">
          See all {total} results for “{term}” →
        </button>
      )}
    </div>
  );
}

function EmptyState(props: {
  recent: string[];
  categories: Category[];
  onRecent: (value: string) => void;
  onClearRecent: () => void;
  onPick: () => void;
}) {
  const { recent, categories, onRecent, onClearRecent, onPick } = props;

  return (
    <div className="py-2">
      {recent.length > 0 && (
        <div className="border-b border-line pb-2">
          <div className="flex items-center justify-between px-5 pb-1 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Recent searches</p>
            <button type="button" onClick={onClearRecent} aria-label="Clear recent searches" className="rounded-md p-1 text-muted hover:bg-soft hover:text-brand">
              <TrashIcon className="size-4" />
            </button>
          </div>
          {recent.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onRecent(value)}
              className="flex w-full items-center gap-3 px-5 py-2 text-left text-sm text-ink hover:bg-soft"
            >
              <ClockIcon className="size-4 text-muted" /> {value}
            </button>
          ))}
        </div>
      )}

      {categories.length > 0 && (
        <div className="pt-2">
          <p className="px-5 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-muted">Browse categories</p>
          {categories.map((c) => (
            <Link key={c.id} href={routes.category(c.slug)} onClick={onPick} className="group flex items-center gap-3 px-5 py-2.5 text-sm text-ink hover:bg-soft">
              <TrendingIcon className="size-4 text-muted" />
              <span className="flex-1">{c.name}</span>
              <ArrowUpRightIcon className="size-4 text-muted group-hover:text-brand" />
            </Link>
          ))}
        </div>
      )}

      {recent.length === 0 && categories.length === 0 && <p className="px-5 py-6 text-center text-sm text-muted">Type at least 2 letters to search.</p>}
    </div>
  );
}

/** This site's /api/search. Never throws: null when offline or cancelled. */
async function searchTitles(q: string, signal: AbortSignal): Promise<{ data: CourseCard[]; total: number } | null> {
  try {
    const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}
