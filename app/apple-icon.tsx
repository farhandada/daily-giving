import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home screen icon: the app's gold coin on its forest green.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#14432F" }}>
        <svg width="150" height="150" viewBox="6 5 52 56">
          <circle cx="32" cy="35" r="22" fill="#C9922A" />
          <circle cx="32" cy="31" r="22" fill="#F0C35A" stroke="#6E4E0E" strokeWidth="1.5" />
          <path d="M32 20a11 11 0 1 0 9.4 16.6 8.8 8.8 0 1 1-9.4-16.6Z" fill="#6E4E0E" />
        </svg>
      </div>
    ),
    size,
  );
}
