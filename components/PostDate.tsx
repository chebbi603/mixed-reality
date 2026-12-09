// Tabler "calendar" outline, same stroke as the dock icons.
const CALENDAR = ["M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z", "M16 3v4", "M8 3v4", "M4 11h16"];

export function PostDate({ week, date, label }: { week: number; date: string; label: string }) {
  return (
    <p className="post-date">
      Week {week}
      <span aria-hidden="true"> · </span>
      <time dateTime={date}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {CALENDAR.map((d) => (
            <path key={d} d={d} />
          ))}
        </svg>
        {label}
      </time>
    </p>
  );
}
