"use client";

import { BASE } from "@/lib/base";
import { steadyFetch } from "@/lib/load";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import MotionShell from "@/components/MotionShell";
import ToolModel, { ToolLcd } from "@/components/ToolModel";
import EventRow, { Closure } from "@/components/EventRow";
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
function when(e: EventItem): [string, string] {
  const sameDay = e.start.slice(0, 10) === e.end.slice(0, 10);
  if (sameDay) return [time(e.start), `to ${time(e.end)}`];
  return [e.today ? "On now" : time(e.start), `until ${day(e.end)}`];
}

const BOROUGHS = ["Brooklyn", "Manhattan", "Queens", "Bronx", "Staten Island", "All"];
const DAYS = [["all", "Every day"], ["today", "Today"], ["next", "Coming up"]] as const;

export default function Tool({ children }: { children?: ReactNode }) {
  const [borough, setBorough] = useState("Brooklyn");
  const [query, setQuery] = useState("");
  const [closuresOnly, setClosuresOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [todayCount, setTodayCount] = useState(0);
  const [searched, setSearched] = useState(""); // the words behind the list on screen
  const [dayPick, setDayPick] = useState<(typeof DAYS)[number][0]>("all");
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
      setEvents([]);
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

  // Today first, then one group for each later day. The list arrives in that order.
  const groups: { title: string; items: EventItem[] }[] = [];
  for (const ev of filtered) {
    if (dayPick !== "all" && ev.today !== (dayPick === "today")) continue;
    const title = ev.today ? "Today" : day(ev.start);
    const g = groups.find((x) => x.title === title);
    if (g) g.items.push(ev);
    else groups.push({ title, items: [ev] });
  }
  groups.sort((a, b) => Number(b.title === "Today") - Number(a.title === "Today"));

  const place = borough === "All" ? "any borough" : borough;

  return (
    <div className="min-h-screen">
      <MotionShell />
      <main className="mx-auto max-w-5xl px-4 pb-24 sm:px-6">
        <section className="nn-hero">
          <div>
            <h1>Why is NYC so crowded today?</h1>
            <p>
              It may be a permitted event: a parade, street fair, block party or race. Pick a
              borough to see what the city has approved, on which streets and when.
            </p>
          </div>

          <ToolModel slug="crowd" />
          <div className="nn-deck">
            <ToolLcd
              label={borough === "All" ? "All boroughs" : borough}
              value={error ? "No list." : loading && !events.length ? undefined : todayCount}
              note={error ? "City events did not load" : loading ? "Reading city event permits" : `${todayCount === 1 ? "permitted event" : "permitted events"} today${searched ? ` matching “${searched}”` : ""}`}
              busy={loading}
              share={error ? null : { slug: "crowd", title: `${borough === "All" ? "New York City" : borough}${searched ? `, “${searched}”` : ""}`, big: todayCount, unit: `${todayCount === 1 ? "permitted event" : "permitted events"} today`, notes: ["Parades, street fairs, block parties and races the city has approved."] }}
            />
            <div className="nn-ctl">
              {error && <p role="alert" className="nn-note">{error}</p>}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  loadEvents(borough, query);
                }}
                className="nn-field"
              >
                <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Try Broadway" aria-label="Street or event name" enterKeyHint="search" />
                <button type="submit" disabled={loading} className="nn-key">Search</button>
              </form>

              <div className="nn-keys is-grid" role="group" aria-label="Borough">
                {BOROUGHS.map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={borough === b}
                    onClick={() => {
                      setBorough(b);
                      loadEvents(b, query);
                    }}
                    className="nn-k"
                  >
                    {b}
                  </button>
                ))}
              </div>
              <button type="button" role="switch" aria-checked={closuresOnly} onClick={() => setClosuresOnly((v) => !v)} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-left text-base font-bold">
                Street closures only
                <span aria-hidden="true" className={`flex h-8 w-14 shrink-0 rounded-full border-[3px] border-[var(--on)] p-[3px] ${closuresOnly ? "bg-[var(--on)]" : ""}`}>
                  <span className={`size-5 rounded-full transition-transform ${closuresOnly ? "translate-x-6 bg-[var(--c)]" : "bg-[var(--on)]"}`} />
                </span>
              </button>
            </div>
          </div>
        </section>

        <section aria-label="Permitted events" aria-live="polite" aria-busy={loading}>
          {!error && events.length > 0 && (
            <div className="nn-keys is-grid mb-7 max-w-xl" role="group" aria-label="Day">
              {DAYS.map(([id, name]) => (
                <button key={id} type="button" aria-pressed={dayPick === id} onClick={() => setDayPick(id)} className="nn-k">{name}</button>
              ))}
            </div>
          )}
          {loading && !events.length ? (
            <p className="nn-sheet text-base text-[var(--c-muted)]">Loading city permits...</p>
          ) : error ? null : groups.length === 0 ? (
            <p className="nn-sheet text-lg font-semibold">
              {searched && !events.length
                ? `Nothing permitted on that street today or coming up. ${borough === "All" ? "Try a nearby avenue." : "Try All, or a nearby avenue."}`
                : `No matching events listed ${dayPick === "today" ? "today " : dayPick === "next" ? "coming up " : ""}for ${place}.`}
            </p>
          ) : (
            <div className={`space-y-9 transition-opacity ${loading ? "opacity-55" : ""}`}>
              {groups.map((g) => (
                <div key={g.title}>
                  <h2 className="dk-display border-b-4 border-[var(--c-ink)] pb-2 text-[2rem]">{g.title}</h2>
                  <ul>
                    {g.items.map((ev) => {
                      const title = eventTitle(ev.name);
                      const [at, until] = when(ev);
                      return (
                        <EventRow key={ev.id} at={at} until={until} title={title}>
                          <p className="mt-1 text-[0.9375rem] leading-snug font-semibold">
                            {title.toLowerCase() !== ev.type.toLowerCase() && <span className="mr-3">{ev.type}</span>}
                            <Closure kind={ev.closure} />
                          </p>
                          {ev.location && <p className="mt-1 text-[0.9375rem] leading-snug text-[var(--c-muted)]">{eventPlace(ev.location)}</p>}
                          {ev.more > 0 && <p className="mt-1 text-[0.875rem] text-[var(--c-muted)]">And {ev.more} more {ev.more === 1 ? "date" : "dates"}</p>}
                        </EventRow>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>

        {children}

        <footer className="mt-14 flex flex-wrap items-center justify-between gap-x-4 border-t-4 border-[var(--c-ink)] pt-3 text-[0.875rem] text-[var(--c-muted)]">
          <span>Built by Drevic. Need a custom web app or site?</span>
          <a href="https://drevic.com?ref=crowd" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-bold text-[var(--c-ink)] underline underline-offset-4">
            drevic.com
          </a>
        </footer>
      </main>
    </div>
  );
}
