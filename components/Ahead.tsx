import { cacheLife } from "next/cache";
import EventRow, { Closure } from "@/components/EventRow";
import { eventPlace, eventTitle } from "@/lib/title";

// Server-rendered from the city's permit list, so the parade dates are in the page before any script runs.
const EVENTS_URL = "https://data.cityofnewyork.us/resource/tvpp-9vvx.json";
const SOURCE = "https://data.cityofnewyork.us/City-Government/NYC-Permitted-Event-Information/tvpp-9vvx";

type Row = Record<string, string>;

async function rows(where: string): Promise<Row[]> {
  const res = await fetch(
    `${EVENTS_URL}?$where=${encodeURIComponent(where)}&$order=start_date_time&$limit=200`,
    { headers: { Accept: "application/json", "User-Agent": "NYCCrowd/1.0" }, signal: AbortSignal.timeout(8500) }
  );
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  // The city list holds test records.
  return ((await res.json()) as Row[]).filter((r) => !/^test event/i.test(r.event_name || ""));
}

async function load() {
  "use cache";
  // New York time in the zoneless form Open Data stores.
  const now = new Date().toLocaleString("sv-SE", { timeZone: "America/New_York" }).replace(" ", "T");
  const today = now.slice(0, 10);
  try {
    const [parades, closed] = await Promise.all([
      rows(`event_type='Parade' AND end_date_time >= '${now}'`),
      rows(`start_date_time <= '${today}T23:59:59' AND end_date_time >= '${now}' AND street_closure_type in ('Full Street Closure','Sidewalk and Street Closure')`),
    ]);
    cacheLife("hours");
    return { today, parades: unique(parades).slice(0, 10), closed: unique(closed) };
  } catch {
    cacheLife("minutes");
    return null;
  }
}

// The city files one permit per date, so keep one row for each event at each spot.
function unique(list: Row[]) {
  const seen = new Map<string, Row>();
  for (const r of list) {
    const k = `${r.event_name}|${r.event_borough}|${r.event_location}`;
    if (!seen.has(k)) seen.set(k, r);
  }
  return [...seen.values()];
}

const day = (s: string) =>
  new Date(`${s.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric", year: "numeric" });

function time(s: string) {
  const h = Number(s.slice(11, 13));
  const m = s.slice(14, 16);
  return `${h % 12 || 12}${m === "00" ? "" : `:${m}`} ${h < 12 ? "AM" : "PM"}`;
}

/** "A between B and C, D between ..." becomes "A, D". */
function streets(location = "") {
  const parts = location.split(",").map((p) => p.replace(/\s+/g, " ").trim()).filter(Boolean);
  const blocks = parts.filter((p) => p.includes(" between "));
  const names = [...new Set((blocks.length ? blocks.map((p) => p.split(" between ")[0]) : parts))];
  return names.join(", ").toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

const short = (s: string) => new Date(`${s.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric" });

/** Parades lead with the date, today's closed streets with the hour. */
function List({ items, byDate }: { items: Row[]; byDate?: boolean }) {
  return (
    <ul className="mt-3">
      {items.map((r, i) => {
        const oneDay = r.end_date_time.slice(0, 10) === r.start_date_time.slice(0, 10);
        const ends = `${oneDay ? "" : `${day(r.end_date_time)}, `}${time(r.end_date_time)}`;
        return (
          <EventRow
            key={`${r.event_id}-${i}`}
            at={byDate ? short(r.start_date_time) : time(r.start_date_time)}
            until={byDate ? `${new Date(`${r.start_date_time.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "long" })}, ${r.start_date_time.slice(0, 4)}` : `to ${ends}`}
            title={eventTitle(r.event_name || "Permitted event")}
          >
            {byDate && <p className="mt-1 text-[0.9375rem] leading-snug font-semibold tabular-nums">{time(r.start_date_time)} to {ends}</p>}
            <p className="mt-1 text-[0.9375rem] leading-snug font-semibold">
              <span className="mr-3">{r.event_borough}</span>
              <Closure kind={r.street_closure_type} />
            </p>
            <p className="mt-1 text-[0.9375rem] leading-snug text-[var(--c-muted)]">{eventPlace(streets(r.event_location))}</p>
          </EventRow>
        );
      })}
    </ul>
  );
}

const link = "font-semibold";

export default async function Ahead() {
  const data = await load();
  return (
    <section aria-labelledby="parades-heading" className="mt-14">
      <h2 id="parades-heading" className="dk-display text-[2rem]">
        NYC parade today and next parades
      </h2>
      {data ? (
        <>
          <p className="mt-2 text-base text-[var(--c-muted)]">
            From the city permit list on {day(data.today)}. Times are permit hours, not always step-off time.
          </p>
          {data.parades.length > 0 && !data.parades.some((r) => r.start_date_time.slice(0, 10) <= data.today) && (
            <p className="mt-3 text-base font-semibold">No parade permit is listed for {day(data.today)}. The next ones are below.</p>
          )}
          {data.parades.length ? (
            <List items={data.parades} byDate />
          ) : (
            <p className="mt-3 text-base font-semibold">The city list had no upcoming parade permit on that date.</p>
          )}
          {data.closed.length > 0 && (
            <>
              <h3 className="mt-10 border-b-4 border-[var(--c-ink)] pb-2 text-[1.5rem] leading-tight">Events with a street closure permit on {day(data.today)}</h3>
              <List items={data.closed} />
            </>
          )}
        </>
      ) : (
        <p className="mt-2 text-base text-[var(--c-muted)]">The parade list did not load. Try the search box above.</p>
      )}
      <p className="mt-4 text-[0.9375rem] leading-relaxed text-[var(--c-muted)]">
        Source:{" "}
        <a href={SOURCE} className={link}>NYC Permitted Event Information</a>. It covers about the next month and can miss protests and late changes.
        For construction and film shoots, check <a href="https://nycnow.app/park" className={link}>ParkWatch</a>. For the usual crowd by hour, see{" "}
        <a href="https://nycnow.app/busy" className={link}>How Busy</a>. For things to attend, see{" "}
        <a href="https://nycnow.app/freeevents" className={link}>Free Events</a>.
      </p>
    </section>
  );
}
