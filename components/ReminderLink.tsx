"use client";

import { dayKey } from "@/lib/streak";

// Adds a daily calendar reminder, starting tomorrow at the time they gave today.
export function ReminderLink({ now, className }: { now: Date; className?: string }) {
  // Rounded down to the quarter hour, so it reads 8:15 PM rather than 8:23 PM.
  const when = new Date(now);
  when.setMinutes(Math.floor(when.getMinutes() / 15) * 15, 0, 0);
  const tomorrow = new Date(when);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const start = dayKey(tomorrow).replace(/-/g, "");
  const time = `${String(when.getHours()).padStart(2, "0")}${String(when.getMinutes()).padStart(2, "0")}`;
  const at = when.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return (
    <a href={`/reminder?start=${start}&time=${time}`} className={className}>
      Remind me daily at {at}
    </a>
  );
}
