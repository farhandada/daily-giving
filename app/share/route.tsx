// A picture of the person's streak for them to share: the day count and the
// jar, in the app's green and gold. The count arrives in the link from their
// own device; nothing about the person is stored or looked up here.
import { ImageResponse } from "next/og";

const W = 1080;
const H = 1350;
const WORDS = "Five a Day day days in a row A few dollars to charity, every day. daily-giving.vercel.app";

// Bricolage Grotesque as in the app. Only the glyphs used are fetched.
async function font(width: number, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(
        `https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@96,${width},${weight}&text=${encodeURIComponent(text)}`,
      )
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

// Where coins rest in the jar, bottom row first (same as components/Coin.tsx).
const SPOTS = [
  [52, 194], [100, 198], [148, 194], [76, 170], [126, 172],
  [100, 146], [52, 148], [148, 148], [76, 122], [126, 124],
];

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("days") ?? "";
  if (!/^[1-9]\d{0,3}$/.test(raw)) return new Response("Bad share link", { status: 400 });
  const days = Number(raw);

  const [condensed, bold, regular] = await Promise.all([font(75, 800, "0123456789"), font(100, 800, WORDS), font(100, 400, WORDS)]);
  const fonts = [
    ...(condensed ? [{ name: "Condensed", data: condensed, weight: 800 as const, style: "normal" as const }] : []),
    ...(bold ? [{ name: "Bricolage", data: bold, weight: 800 as const, style: "normal" as const }] : []),
    ...(regular ? [{ name: "Bricolage", data: regular, weight: 400 as const, style: "normal" as const }] : []),
  ];
  const numberSize = raw.length === 1 ? 640 : raw.length === 2 ? 560 : raw.length === 3 ? 420 : 320;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "88px 88px 80px",
          background: "#14432F",
          color: "#FFFFFF",
          fontFamily: fonts.length ? "Bricolage" : undefined,
        }}
      >
        <div style={{ fontSize: 52, fontWeight: 800 }}>Five a Day</div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 72 }}>
          <div
            style={{
              fontSize: numberSize,
              fontWeight: 800,
              lineHeight: 0.82,
              letterSpacing: -numberSize / 30,
              color: "#F0C35A",
              fontFamily: condensed ? "Condensed" : undefined,
            }}
          >
            {raw}
          </div>
          <div style={{ fontSize: 96, fontWeight: 800, marginTop: 36, letterSpacing: -2 }}>{days === 1 ? "day in a row" : "days in a row"}</div>
        </div>

        <div style={{ display: "flex", flex: 1, alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", maxWidth: 560 }}>
            <div style={{ display: "flex", flexDirection: "column", fontSize: 44, lineHeight: 1.2, color: "#D5E4DC" }}>
              <span>A few dollars to charity,</span>
              <span>every day.</span>
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, marginTop: 24 }}>daily-giving.vercel.app</div>
          </div>
          <svg width="300" height="345" viewBox="0 0 200 230">
            <path
              d="M50 16h100v24c22 8 34 26 34 50v100c0 16-12 28-28 28H44c-16 0-28-12-28-28V90c0-24 12-42 34-50Z"
              fill="#1D5A40"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {SPOTS.slice(0, Math.min(days, SPOTS.length)).map(([x, y], i) => (
              <g key={i}>
                <ellipse cx={x} cy={y + 5} rx="26" ry="15" fill="#C9922A" />
                <ellipse cx={x} cy={y} rx="26" ry="15" fill="#F0C35A" stroke="#6E4E0E" strokeWidth="1.6" />
              </g>
            ))}
            <path d="M34 92c0-16 8-28 22-34" fill="none" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="5" strokeLinecap="round" />
            <rect x="40" y="6" width="120" height="14" rx="7" fill="#1D5A40" stroke="#FFFFFF" strokeWidth="3" />
          </svg>
        </div>
      </div>
    ),
    { width: W, height: H, fonts: fonts.length ? fonts : undefined, headers: { "Cache-Control": "public, max-age=86400" } },
  );
}
