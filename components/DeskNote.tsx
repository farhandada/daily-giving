import Link from "next/link";
import { charities } from "@/lib/charities";
import { DAILY_AMOUNT } from "@/lib/streak";

// Only on laptop screens: tells a visitor on a big screen what the phone
// column next to it is. Comes after the app in the page so screen readers
// reach the app first; it is moved to the left visually.
export function DeskNote() {
  return (
    <aside aria-label="About this app" className="hidden max-w-[340px] lg:sticky lg:top-0 lg:order-first lg:flex lg:h-dvh lg:flex-col lg:justify-center lg:self-start">
      <p className="text-[32px] leading-tight font-extrabold">Daily giving</p>
      <p className="mt-3 text-lg leading-snug">
        Give ${DAILY_AMOUNT} a day and keep the habit going. We graded {charities.length} charities from their own public tax returns, IRS Form 990.
      </p>
      <p className="mt-4 text-[15px] leading-relaxed text-muted">
        Made for phones. Try it here, or open <span className="whitespace-nowrap font-semibold text-ink">daily-giving.vercel.app</span> on your phone. Your streak is saved on the device you use.
      </p>
      <Link href="/how-we-grade" className="mt-4 inline-flex min-h-11 items-center text-[15px] font-semibold text-give-edge underline underline-offset-2">
        How we grade
      </Link>
    </aside>
  );
}
