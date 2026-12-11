import { ImageResponse } from "next/og";
import { charities } from "@/lib/charities";

export const alt = "Daily giving: build a daily giving habit with charities graded from their public tax filings.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COUNT = String(charities.length); // from the verified charity table
const TEXT = `${COUNT}charities graded Build a daily giving habit. Every grade comes from the charity’s own IRS Form 990.`;

// Bricolage Grotesque as in the app: condensed for the number, normal width for words. Only the glyphs used are fetched.
async function font(width: number, weight: number): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@96,${width},${weight}&text=${encodeURIComponent(TEXT)}`,
      )
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [condensed, bold, regular] = await Promise.all([font(75, 800), font(100, 800), font(100, 400)]);
  const fonts = [
    ...(condensed ? [{ name: "Condensed", data: condensed, weight: 800 as const, style: "normal" as const }] : []),
    ...(bold ? [{ name: "Bricolage", data: bold, weight: 800 as const, style: "normal" as const }] : []),
    ...(regular ? [{ name: "Bricolage", data: regular, weight: 400 as const, style: "normal" as const }] : []),
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 72,
          padding: "0 96px",
          background: "#FFFFFF",
          color: "#1B1B1F",
          fontFamily: fonts.length ? "Bricolage" : undefined,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", color: "#C2410C" }}>
          <div style={{ fontSize: 340, fontWeight: 800, lineHeight: 0.82, letterSpacing: -10, fontFamily: condensed ? "Condensed" : undefined }}>
            {COUNT}
          </div>
          <div style={{ fontSize: 48, fontWeight: 800, color: "#1B1B1F", marginTop: 16 }}>charities graded</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 72, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 }}>
            <span>Build a daily</span>
            <span>giving habit.</span>
          </div>
          <div style={{ fontSize: 36, color: "#5C5F66", marginTop: 28, lineHeight: 1.25 }}>
            Every grade comes from the charity’s own IRS Form 990.
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: fonts.length ? fonts : undefined },
  );
}
