import { nice } from "@/lib/names";

/** People type permit titles by hand: "fish for shabbos", "BLOCK PARTY". For display only. */
export function eventTitle(s: string) {
  const t = nice(s);
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** "THROOP AVENUE between LORIMER STREET and MIDDLETON STREET": fix each run of capitals, keep the words between. */
export function eventPlace(s = "") {
  return s.replace(/\s*,\s*/g, ", ").replace(/\b\d*[A-Z][A-Z0-9'.-]+(?: +[A-Z0-9][A-Z0-9'.-]*(?![a-z]))*/g, (run) => nice(run));
}
