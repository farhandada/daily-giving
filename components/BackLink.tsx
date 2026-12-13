"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { slideBack } from "@/lib/back";

type NavigationLike = { canGoBack?: boolean };

// Goes back to the page you came from when that page is part of this app.
// Otherwise (opened in a new tab, or a browser without the Navigation API)
// it is a plain link to the fallback, so it never leaves the site.
export function BackLink({ fallback }: { fallback: string }) {
  const router = useRouter();
  return (
    <Link
      href={fallback}
      transitionTypes={["nav-back"]}
      onClick={(e) => {
        const nav = (window as unknown as { navigation?: NavigationLike }).navigation;
        if (nav?.canGoBack) {
          e.preventDefault();
          slideBack(() => router.back());
        }
      }}
      className="-ml-1 inline-flex h-11 w-fit items-center gap-1 px-1 text-[15px] font-semibold text-give-edge"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m15 18-6-6 6-6" />
      </svg>
      Back
    </Link>
  );
}
