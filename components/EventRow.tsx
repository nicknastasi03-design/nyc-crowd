import type { ReactNode } from "react";

/** One permit on the ruled sheet: when it is on the left, what it is on the right. */
export default function EventRow({ at, until, title, children }: { at: ReactNode; until?: ReactNode; title: ReactNode; children?: ReactNode }) {
  return (
    <li className="grid grid-cols-[6.25rem_minmax(0,1fr)] gap-x-3 border-t border-[var(--c-border)] py-4 first:border-t-0 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-5">
      <div className="tabular-nums">
        <p className="text-[1.375rem] leading-tight font-extrabold [font-stretch:76%]">{at}</p>
        {until && <p className="mt-0.5 text-[0.875rem] leading-snug text-[var(--c-muted)]">{until}</p>}
      </div>
      <div className="min-w-0 break-words">
        <h3 className="text-[1.25rem] leading-tight font-extrabold [font-stretch:86%]">{title}</h3>
        {children}
      </div>
    </li>
  );
}

/** The closure the permit asks for. A full closure reads loud, a curb lane stays quiet. */
export function Closure({ kind }: { kind: string }) {
  if (!kind || /^(none|n\/a)$/i.test(kind)) return null;
  return /full street|sidewalk and street/i.test(kind)
    ? <span className="font-extrabold text-[var(--c-bad)]">{kind}</span>
    : <span className="text-[var(--c-muted)]">{kind}</span>;
}
