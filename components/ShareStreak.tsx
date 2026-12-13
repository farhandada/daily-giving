"use client";

import { useEffect, useRef, useState } from "react";

// Shares a picture of the streak through the phone's share sheet. The picture
// is fetched ahead of the tap, because the share sheet only opens straight
// from a tap. Where files cannot be shared (most laptops), it saves the
// picture instead.
export function ShareStreak({ days, className }: { days: number; className?: string }) {
  const file = useRef<File | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let live = true;
    file.current = null;
    fetch(`/share?days=${days}`)
      .then((r) => (r.ok ? r.blob() : null))
      .then((b) => {
        if (live && b) file.current = new File([b], `five-a-day-${days}-days.png`, { type: "image/png" });
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [days]);

  async function share() {
    const text = `${days} ${days === 1 ? "day" : "days"} in a row of giving with Five a Day. https://daily-giving.vercel.app`;
    const f = file.current;
    try {
      if (f && navigator.canShare?.({ files: [f] })) {
        await navigator.share({ files: [f], text });
        return;
      }
      if (!f && navigator.share) {
        await navigator.share({ text });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return; // they closed the sheet
    }
    if (!f) return;
    const url = URL.createObjectURL(f);
    const a = document.createElement("a");
    a.href = url;
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setSaved(true);
  }

  return (
    <button type="button" onClick={share} className={className}>
      {saved ? "Picture saved" : "Share my streak"}
      <span className="sr-only" aria-live="polite">
        {saved ? "The picture of your streak was saved to this device." : ""}
      </span>
    </button>
  );
}
