import Link from "next/link";
import { charities } from "@/lib/charities";
import { Coin, Jar } from "./Coin";

// Only on laptop screens: tells a visitor on a big screen what the phone
// column next to it is. Comes after the app in the page so screen readers
// reach the app first; it is moved to the left visually.
export function DeskNote() {
  return (
    <aside aria-label="About this app" className="hidden max-w-[360px] text-white lg:sticky lg:top-0 lg:order-first lg:flex lg:h-dvh lg:flex-col lg:justify-center lg:self-start">
      <div className="flex items-end gap-3" aria-hidden="true">
        <Jar width={96} coins={5} tone="dark" />
        <Coin size={52} label="$5" className="mb-2 -rotate-12" />
      </div>
      <p className="mt-6 text-[40px] leading-none font-bold tracking-[-0.02em]">Five a Day</p>
      <p className="mt-4 text-lg leading-snug">
        Drop in a few dollars every day, to any charity you choose, and keep the habit going. We graded {charities.length} charities from their own public tax returns, IRS Form 990.
      </p>
      <p className="mt-4 text-[15px] leading-relaxed text-mist">
        Made for phones. Try it here, or open <span className="font-semibold whitespace-nowrap text-white">daily-giving.vercel.app</span> on your phone. Your streak is saved on the device you use.
      </p>
      <Link href="/how-we-grade" transitionTypes={["nav-forward"]} className="mt-4 inline-flex min-h-11 w-fit items-center text-[15px] font-semibold text-white underline underline-offset-2">
        How we grade
      </Link>
    </aside>
  );
}
