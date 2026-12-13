// A section that starts closed: the heading is the button, the detail opens
// under it. Plain <details>, so it works without any script.
export function Fold({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <details className="group border-b-2 border-hairline">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-[17px] font-extrabold">{title}</span>
          {hint && <span className="block text-[13px] text-muted">{hint}</span>}
        </span>
        <svg className="shrink-0 text-give-edge transition-transform group-open:rotate-180" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}
