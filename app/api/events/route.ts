import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 30;

const EVENTS_URL = "https://data.cityofnewyork.us/resource/tvpp-9vvx.json";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const borough = sp.get("borough")?.trim() || "Brooklyn";
  const q = sp.get("q")?.trim();

  // New York time in the zoneless form Open Data stores.
  const now = new Date().toLocaleString("sv-SE", { timeZone: "America/New_York" }).replace(" ", "T");
  const today = now.slice(0, 10);
  const clauses = [`end_date_time >= '${now}'`];
  if (borough && borough !== "All") {
    clauses.push(`event_borough='${borough.replace(/'/g, "''")}'`);
  }
  if (q) {
    const safe = q.replace(/'/g, "''").toUpperCase();
    clauses.push(`(upper(event_name) like '%${safe}%' OR upper(event_location) like '%${safe}%' OR upper(event_type) like '%${safe}%')`);
  }

  const url = `${EVENTS_URL}?$where=${encodeURIComponent(
    clauses.join(" AND ")
  )}&$order=${encodeURIComponent("start_date_time ASC")}&$limit=3000`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8500);

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "NYCCrowd/1.0" },
      signal: controller.signal,
      next: { revalidate: 1800 },
    });
    if (!res.ok) {
      return NextResponse.json(
        { error: `NYC Events API returned HTTP ${res.status}` },
        { status: 502 }
      );
    }

    // The city list holds test records.
    const rows = ((await res.json()) as Array<Record<string, string>>).filter((r) => !/^test event/i.test(r.event_name || ""));
    // The city files one permit per date, so the same event at the same spot becomes one entry with its other dates counted.
    const byEvent = new Map<string, {
      id: string; name: string; type: string; borough: string; location: string; closure: string;
      start: string; end: string; today: boolean; dates: string[];
    }>();
    rows.forEach((r, i) => {
      const e = {
      id: `${r.event_id || "ev"}-${i}`,
      name: (r.event_name || "Permitted Event").trim(),
      type: r.event_type || "Event",
      borough: r.event_borough || borough,
      location: r.event_location || "",
      closure: r.street_closure_type || "None",
      start: (r.start_date_time || "").slice(0, 16).replace("T", " "),
      end: (r.end_date_time || "").slice(0, 16).replace("T", " "),
      today: (r.start_date_time || "").slice(0, 10) <= today,
      dates: [(r.start_date_time || "").slice(0, 10)],
      };
      const key = `${e.name}|${e.borough}|${e.location.replace(/\s+/g, " ")}`.toUpperCase();
      const had = byEvent.get(key);
      if (!had) byEvent.set(key, e);
      else if (!had.dates.includes(e.dates[0])) had.dates.push(e.dates[0]);
    });
    // Closed streets first, then today's bigger events, then ball games. Later games are left out.
    const rank = (e: { today: boolean; closure: string; type: string }) =>
      (e.today ? 0 : 3) + (/^sport/i.test(e.type) ? 2 : /none|n\/a/i.test(e.closure) ? 1 : 0);
    const all = [...byEvent.values()].filter((e) => e.today || !/^sport/i.test(e.type));
    const todayCount = all.filter((e) => e.today).length;
    // The next 40, plus any later street closure so the closures button still finds them.
    const later = all.filter((e) => !e.today).filter((e, i) => i < 40 || /full street|sidewalk and street/i.test(e.closure));
    const events = [...all.filter((e) => e.today).sort((a, b) => rank(a) - rank(b) || a.start.localeCompare(b.start)).slice(0, 80), ...later]
      .map(({ dates, ...e }) => ({ ...e, more: dates.length - 1 }));

    return NextResponse.json(
      { borough, events, todayCount },
      { headers: { "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load NYC events" },
      { status: 500 }
    );
  } finally {
    clearTimeout(timer);
  }
}
