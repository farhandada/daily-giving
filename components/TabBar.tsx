import Link from "next/link";

const TABS = [
  { href: "/", label: "Today" },
  { href: "/find", label: "Find" },
  { href: "/giving", label: "My giving" },
];

export function TabBar({ current }: { current: string }) {
  return (
    <nav aria-label="Main" className="mt-4 flex border-t-2 border-hairline">
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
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
