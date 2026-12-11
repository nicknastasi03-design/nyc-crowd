"use client";

import { BASE } from "@/lib/base";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Loader2,
  MapPin,
  Search,
  TrainFront,
} from "lucide-react";
import MotionShell from "@/components/MotionShell";

interface EventItem {
  id: string;
  name: string;
  type: string;
  borough: string;
  location: string;
  closure: string;
  start: string;
  end: string;
}

const BOROUGHS = ["Brooklyn", "Manhattan", "Queens", "Bronx", "Staten Island", "All"];

export default function Home() {
  const [borough, setBorough] = useState("Brooklyn");
  const [query, setQuery] = useState("");
  const [closuresOnly, setClosuresOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const loadEvents = useCallback(async (boro: string, q: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ borough: boro });
      if (q.trim()) params.set("q", q.trim());
      const res = await fetch(`${BASE}/api/events?${params.toString()}`, {
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load events");
      setEvents(json.events || []);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => loadEvents("Brooklyn", ""), 0);
    return () => clearTimeout(t);
  }, [loadEvents]);

  const filtered = events.filter((ev) =>
    closuresOnly ? ev.closure && !/none|n\/a/i.test(ev.closure) : true
  );

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MotionShell />
      <header className="sticky top-0 z-30 border-b border-[#dfd3c6] bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="dk-display text-lg sm:text-xl font-bold text-[#231a16] whitespace-nowrap">
              NYC Crowd
            </span>
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-widest text-[#b45309]">
              crowd.nycsubway.app
            </span>
          </div>

          <nav className="flex shrink-0 items-center gap-2.5 sm:gap-3 text-xs font-medium text-[#665850]">
            <a href="https://nycsubway.app" className="inline-flex items-center gap-1 hover:underline">
              <TrainFront className="h-3.5 w-3.5 text-[#b45309]" />
              Subway
            </a>
            <a href="https://airport.nycsubway.app" className="hover:underline">
              Airport
            </a>
            <a href="https://pitstop.nycsubway.app" className="hidden sm:inline hover:underline">
              Pitstop
            </a>
            <a
              href="https://www.checkmyblock.me"
              className="inline-flex items-center gap-1 font-semibold text-[#231a16] hover:underline"
            >
              <MapPin className="h-3.5 w-3.5 text-[#b45309]" />
              CheckMyBlock
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 space-y-8">
        <section className="grid gap-8 border-b border-[#dfd3c6] pb-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div className="space-y-3">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#b45309]">
              NYC Permitted Events &amp; Street Closures
            </div>
            <h1 data-reveal-text className="dk-display text-4xl font-semibold text-[#231a16] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">Why is my block</span>
              </span>
              <span className="line-mask">
                <span className="reveal-item">packed today?</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#665850]">
              Live NYC permitted street fairs, parades, block parties, athletic runs, and road
              closures so you don&apos;t walk straight into gridlock.
            </p>
          </div>

          <div className="space-y-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadEvents(borough, query);
              }}
              className="flex items-center gap-2 rounded-xl border border-[#dfd3c6] bg-white p-1.5 shadow-sm"
            >
              <Search className="ml-2.5 h-4 w-4 shrink-0 text-[#665850]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter street or event (e.g. Flatbush, Prospect)..."
                className="w-full bg-transparent py-2 text-sm text-[#231a16] placeholder-[#8c7b71] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                data-magnetic="0.28"
                className="shrink-0 rounded-lg bg-[#b45309] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:opacity-90 disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-1.5">
              {BOROUGHS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    setBorough(b);
                    loadEvents(b, query);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium ${
                    borough === b
                      ? "border-[#b45309] bg-[#efe6dc] text-[#231a16]"
                      : "border-[#dfd3c6] bg-white text-[#665850] hover:bg-[#efe6dc]"
                  }`}
                >
                  {b}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setClosuresOnly((v) => !v)}
                className={`ml-auto rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  closuresOnly
                    ? "border-[#b45309] bg-[#b45309] text-white"
                    : "border-[#dfd3c6] bg-white text-[#665850]"
                }`}
              >
                Street Closures Only
              </button>
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800">
            {error}
          </div>
        )}

        <section aria-live="polite" aria-busy={loading} className="space-y-3">
          {loading ? (
            <div className="py-10 text-center text-sm text-[#665850]">
              Loading NYC Permitted Events...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-[#dfd3c6] bg-white p-6 text-center text-sm text-[#665850]">
              No matching upcoming events found in {borough}.
            </div>
          ) : (
            <div className="rounded-xl border border-[#dfd3c6] bg-white divide-y divide-[#dfd3c6] overflow-hidden">
              {filtered.map((ev) => {
                const hasClosure = ev.closure && !/none|n\/a/i.test(ev.closure);
                return (
                  <div key={ev.id} className="p-4 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold text-[#231a16]">{ev.name}</h2>
                        <span className="rounded bg-[#efe6dc] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#665850]">
                          {ev.type}
                        </span>
                        {hasClosure && (
                          <span className="rounded bg-rose-50 border border-rose-200 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-700">
                            {ev.closure}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#665850]">
                        <CalendarDays className="h-3 w-3" />
                        {ev.start}
                      </span>
                    </div>
                    {ev.location && (
                      <p className="text-xs text-[#665850]">{ev.location}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[#dfd3c6] pt-6 text-xs text-[#665850]">
          <span>Built by Drevic — Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=crowd"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[#b45309] hover:underline"
          >
            drevic.com
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </footer>
      </main>
    </div>
  );
}
