import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col px-6 pt-16 pb-8">
      <p className="text-[88px] leading-[0.85] font-extrabold tracking-[-0.03em] text-flame-deep [font-stretch:75%]">404</p>
      <h1 className="mt-3 text-[26px] font-extrabold">This page isn&rsquo;t here.</h1>
      <p className="mt-2 text-[15px] text-muted">The link may be old, or the charity may have left our list.</p>
      <Link
        href="/"
        className="mt-auto flex h-14 w-full items-center justify-center rounded-2xl bg-give text-xl font-extrabold text-white shadow-[0_4px_0_var(--give-edge)] active:translate-y-1 active:shadow-none"
      >
        Go to Today
      </Link>
    </main>
  );
}
