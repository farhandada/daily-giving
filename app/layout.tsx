import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";
import { MotionProvider } from "@/components/MotionProvider";
import { DeskNote } from "@/components/DeskNote";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  axes: ["opsz", "wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://daily-giving.vercel.app"),
  title: "Daily giving",
  description:
    "Build a small daily giving habit with charities graded from their public tax filings.",
  openGraph: {
    title: "Daily giving",
    description: "Build a small daily giving habit with charities graded from their public tax filings.",
    url: "/",
    siteName: "Daily giving",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bricolage.variable} antialiased`}>
      <body className="min-h-dvh">
        <div className="lg:flex lg:justify-center lg:gap-20">
          {/* Phone-width column; on a laptop it sits centered on a light grey desk. */}
          <div className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col bg-page sm:my-6 sm:min-h-[calc(100dvh-3rem)] sm:rounded-[32px] sm:border sm:border-hairline lg:mx-0">
            <MotionProvider>{children}</MotionProvider>
          </div>
          <DeskNote />
        </div>
      </body>
    </html>
  );
}
