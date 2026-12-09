import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 30;

const EVENTS_URL = "https://data.cityofnewyork.us/resource/tvpp-9vvx.json";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const borough = sp.get("borough")?.trim() || "Brooklyn";
  const q = sp.get("q")?.trim();

  const today = new Date().toISOString().slice(0, 10);
  const clauses = [`end_date_time >= '${today}T00:00:00'`];
  if (borough && borough !== "All") {
    clauses.push(`event_borough='${borough.replace(/'/g, "''")}'`);
  }
  if (q) {
    const safe = q.replace(/'/g, "''").toUpperCase();
    clauses.push(`(upper(event_name) like '%${safe}%' OR upper(event_location) like '%${safe}%')`);
  }

  const url = `${EVENTS_URL}?$where=${encodeURIComponent(
    clauses.join(" AND ")
  )}&$order=${encodeURIComponent("start_date_time ASC")}&$limit=45`;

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

    const rows = (await res.json()) as Array<Record<string, string>>;
    const events = rows.map((r, i) => ({
      id: r.event_id || `ev-${i}`,
      name: r.event_name || "Permitted Event",
      type: r.event_type || "Event",
      borough: r.event_borough || borough,
      location: r.event_location || "",
      closure: r.street_closure_type || "None",
      start: (r.start_date_time || "").slice(0, 16).replace("T", " "),
      end: (r.end_date_time || "").slice(0, 16).replace("T", " "),
    }));

    return NextResponse.json(
      { borough, events },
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
