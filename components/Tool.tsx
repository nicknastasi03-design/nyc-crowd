"use client";

import { BASE } from "@/lib/base";
import { steadyFetch } from "@/lib/load";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Loader2,
  Search,
} from "lucide-react";
import MotionShell from "@/components/MotionShell";
import ToolModel, { ToolLcd } from "@/components/ToolModel";
import { eventPlace, eventTitle } from "@/lib/title";

interface EventItem {
  id: string;
  name: string;
  type: string;
  borough: string;
  location: string;
  closure: string;
  start: string;
  end: string;
  today: boolean;
  more: number;
}

const day = (s: string) => new Date(`${s.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
const time = (s: string) => new Date(s.replace(" ", "T")).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(":00", "");
function when(e: EventItem) {
  const sameDay = e.start.slice(0, 10) === e.end.slice(0, 10);
  const span = sameDay ? `${e.today ? "Today" : day(e.start)}, ${time(e.start)} to ${time(e.end)}` : e.today ? `On now, until ${day(e.end)}` : `${day(e.start)} to ${day(e.end)}`;
  return span + (e.more ? `, and ${e.more} more ${e.more === 1 ? "date" : "dates"}` : "");
}

const TAG = "rounded bg-[var(--c-surface-2)] px-2 py-0.5 font-mono text-[0.625rem] font-semibold text-[var(--c-muted)]";
const BOROUGHS = ["Brooklyn", "Manhattan", "Queens", "Bronx", "Staten Island", "All"];

export default function Tool({ children }: { children?: ReactNode }) {
  const [borough, setBorough] = useState("Brooklyn");
  const [query, setQuery] = useState("");
  const [closuresOnly, setClosuresOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [todayCount, setTodayCount] = useState(0);
  const [searched, setSearched] = useState(""); // the words behind the list on screen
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
      const res = await steadyFetch(`${BASE}/api/events?${params.toString()}`, {
        signal: controller.signal,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load events");
      setEvents(json.events || []);
      setTodayCount(json.todayCount || 0);
      setSearched(q.trim());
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
    closuresOnly ? /full street|sidewalk and street/i.test(ev.closure) : true
  );

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MotionShell />
      <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14 space-y-8">
        <section className="nn-hero">
          <div className="space-y-3">
            <div className="text-[0.8125rem] font-semibold text-[var(--c-accent)]">
              NYC Crowds Today
            </div>
            <h1 data-reveal-text className="dk-display text-4xl font-semibold text-[var(--c-ink)] sm:text-5xl">
              <span className="line-mask">
                <span className="reveal-item">Why is NYC</span>
              </span>{" "}
              <span className="line-mask">
                <span className="reveal-item">so crowded today?</span>
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[var(--c-muted)]">
              It may be a permitted event: a parade, street fair, block party or race. Pick a
              borough to see what the city has approved, on which streets and when.
            </p>
          </div>

          <ToolModel slug="crowd" />
          <div className="nn-deck">
            <ToolLcd label={borough === "All" ? "All boroughs" : borough} value={error || (loading && !events.length) ? undefined : todayCount} note={error ? "Events did not load" : loading ? "Reading city event permits" : todayCount === 1 ? "permitted event today" : "permitted events today"} busy={loading} />
            <div className="nn-ctl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                loadEvents(borough, query);
              }}
              className="nn-field"
            >
              <Search className="ml-2.5 h-4 w-4 shrink-0 text-[var(--c-muted)]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Try Broadway"
                className="w-full bg-transparent py-2 text-sm text-[var(--c-ink)] placeholder-[var(--c-subtle)] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                data-magnetic="0.28"
                className="shrink-0 rounded-lg nn-key px-4 py-2 text-[0.8125rem] font-semibold text-[var(--c-surface)] hover:opacity-90 disabled:opacity-60"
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
                  className={`nn-k ${
                    borough === b
                      ? "is-on"
                      : ""
                  }`}
                >
                  {b}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setClosuresOnly((v) => !v)}
                className={`nn-k sm:ml-auto ${
                  closuresOnly
                    ? "is-on"
                    : ""
                }`}
              >
                Street closures only
              </button>
            </div>
            </div>
          </div>
        </section>

        {error && (
          <div className="nn-note bg-[var(--c-bad-soft)] p-4 text-sm text-[var(--c-bad)]">
            {error}
          </div>
        )}

        <section aria-live="polite" aria-busy={loading} className="space-y-3">
          {loading ? (
            <div className="py-10 text-center text-sm text-[var(--c-muted)]">
              Loading city permits...
            </div>
          ) : filtered.length === 0 ? (
            <div className="nn-sheet text-center text-sm text-[var(--c-muted)]">
              {searched && !events.length
                ? `Nothing permitted on that street today or coming up. ${borough === "All" ? "Try a nearby avenue." : "Try All, or a nearby avenue."}`
                : `No matching events listed for ${borough === "All" ? "any borough" : borough}.`}
            </div>
          ) : (
            [
              { title: "Today", items: filtered.filter((ev) => ev.today) },
              { title: "Coming up", items: filtered.filter((ev) => !ev.today) },
            ].filter((g) => g.items.length).map((g) => (
            <div key={g.title} className="space-y-3 pt-4 first:pt-0">
            <h2 className="text-lg font-semibold text-[var(--c-ink)]">{g.title}</h2>
            <div className="nn-sheet divide-y divide-[var(--c-border)]">
              {g.items.map((ev) => {
                const hasClosure = ev.closure && !/none|n\/a/i.test(ev.closure);
                const title = eventTitle(ev.name);
                return (
                  <div key={ev.id} className="p-4 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-[var(--c-ink)]">{title}</h3>
                        {title.toLowerCase() !== ev.type.toLowerCase() && <span className={TAG}>{ev.type}</span>}
                        {hasClosure && (
                          <span className={/^curb lane only$/i.test(ev.closure) ? TAG : "rounded bg-[var(--c-bad-soft)] border border-[var(--c-bad)]/30 px-2 py-0.5 font-mono text-[0.625rem] font-bold text-[var(--c-bad)]"}>
                            {ev.closure}
                          </span>
                        )}
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-[0.6875rem] text-[var(--c-muted)]">
                        <CalendarDays className="h-3 w-3" />
                        {when(ev)}
                      </span>
                    </div>
                    {ev.location && (
                      <p className="text-xs text-[var(--c-muted)]">{eventPlace(ev.location)}</p>
                    )}
                  </div>
                );
              })}
            </div>
            </div>
            ))
          )}
        </section>

        {children}


        <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--c-border)] pt-6 text-xs text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a
            href="https://drevic.com?ref=crowd"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[var(--c-accent)] hover:underline"
          >
            drevic.com
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </footer>
      </main>
    </div>
  );
}
