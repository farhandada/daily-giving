import Link from "next/link";

const TABS = [
  { href: "/", label: "Today" },
  { href: "/find", label: "Find" },
  { href: "/giving", label: "My giving" },
];

export function TabBar({ current }: { current: string }) {
  const at = TABS.findIndex((t) => t.href === current);
  return (
    // Named so the bar stays put while the screen above it slides.
    <nav aria-label="Main" className="mt-4 flex border-t-2 border-hairline" style={{ viewTransitionName: "tab-bar" }}>
      {TABS.map((t, i) => (
        <Link
          key={t.href}
          href={t.href}
          transitionTypes={i === at ? undefined : [i > at ? "nav-forward" : "nav-back"]}
          aria-current={current === t.href ? "page" : undefined}
          className={`-mt-0.5 flex h-14 flex-1 items-center justify-center border-t-[3px] text-[15px] ${
            current === t.href ? "border-flame-deep font-extrabold text-ink" : "border-transparent font-semibold text-muted"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
