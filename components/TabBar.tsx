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
          className={`flex h-14 flex-1 items-center justify-center text-[15px] font-semibold ${
            current === t.href ? "text-ink" : "text-muted"
          }`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
