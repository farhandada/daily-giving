"use client";

import { useEffect, useRef, useState } from "react";

// Shares a picture of the streak through the phone's share sheet. The picture
// is drawn here, on the device, in the app's own font: the day count is never
// sent anywhere unless the person shares it. It is drawn ahead of the tap,
// because the share sheet only opens straight from a tap. Where files cannot
// be shared (most laptops), the picture is saved instead.

const W = 1080;
const H = 1350;
// Where coins rest in the jar, bottom row first (same as components/Coin.tsx).
const SPOTS = [
  [52, 194], [100, 198], [148, 194], [76, 170], [126, 172],
  [100, 146], [52, 148], [148, 148], [76, 122], [126, 124],
];

function ellipse(ctx: CanvasRenderingContext2D, x: number, y: number, fill: string, stroke?: string) {
  ctx.beginPath();
  ctx.ellipse(x, y, 26, 15, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

async function draw(days: number): Promise<File | null> {
  const family = getComputedStyle(document.body).fontFamily;
  const digits = String(days);
  const numberSize = digits.length === 1 ? 640 : digits.length === 2 ? 560 : digits.length === 3 ? 420 : 320;
  const fonts = [`800 condensed ${numberSize}px ${family}`, `800 96px ${family}`, `400 44px ${family}`];
  try {
    await Promise.all(fonts.map((f) => document.fonts.load(f, `${digits} days in a row`)));
  } catch {}

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#14432F";
  ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "alphabetic";

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 52px ${family}`;
  ctx.fillText("Five a Day", 88, 138);

  ctx.fillStyle = "#F0C35A";
  ctx.font = fonts[0];
  const numberBase = 212 + numberSize * 0.76;
  ctx.fillText(digits, 80, numberBase);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = fonts[1];
  ctx.fillText(days === 1 ? "day in a row" : "days in a row", 88, numberBase + 150);

  ctx.fillStyle = "#D5E4DC";
  ctx.font = fonts[2];
  ctx.fillText("A few dollars to charity,", 88, 1140);
  ctx.fillText("every day.", 88, 1194);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 36px ${family}`;
  ctx.fillText("daily-giving.vercel.app", 88, 1262);

  // The jar, bottom right, with a coin for each day up to a full jar.
  ctx.save();
  ctx.translate(692, 925);
  ctx.scale(1.5, 1.5);
  ctx.lineJoin = "round";
  const body = new Path2D("M50 16h100v24c22 8 34 26 34 50v100c0 16-12 28-28 28H44c-16 0-28-12-28-28V90c0-24 12-42 34-50Z");
  ctx.fillStyle = "#1D5A40";
  ctx.fill(body);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#FFFFFF";
  ctx.stroke(body);
  for (const [x, y] of SPOTS.slice(0, Math.min(days, SPOTS.length))) {
    ellipse(ctx, x, y + 5, "#C9922A");
    ellipse(ctx, x, y, "#F0C35A", "#6E4E0E");
  }
  ctx.lineCap = "round";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.stroke(new Path2D("M34 92c0-16 8-28 22-34"));
  ctx.beginPath();
  ctx.roundRect(40, 6, 120, 14, 7);
  ctx.fillStyle = "#1D5A40";
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#FFFFFF";
  ctx.stroke();
  ctx.restore();

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  return blob ? new File([blob], `five-a-day-${days}-days.png`, { type: "image/png" }) : null;
}

export function ShareStreak({ days, className }: { days: number; className?: string }) {
  const picture = useRef<Promise<File | null> | null>(null);
  const ready = useRef<File | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let live = true;
    ready.current = null;
    picture.current = draw(days).catch(() => null);
    picture.current.then((f) => {
      if (live) ready.current = f;
    });
    return () => {
      live = false;
    };
  }, [days]);

  async function share() {
    const text = `${days} ${days === 1 ? "day" : "days"} in a row of giving with Five a Day. https://daily-giving.vercel.app`;
    // Already drawn in almost every case; otherwise wait for it.
    const f = ready.current ?? (await picture.current) ?? null;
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
