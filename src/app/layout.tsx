import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Pinyon_Script } from "next/font/google";
import "./globals.css";

const pinyon = Pinyon_Script({
  variable: "--font-pinyon",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

const cinzel = Cinzel({
  variable: "--font-cinzel",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Albin & Greeshma · 28 December 2026",
  description:
    "Together with their families, Albin K Sabu and Dr. Greeshma Raju invite you to celebrate their wedding at St Mary's Lalam Church, Pala on Monday, 28 December 2026.",
  openGraph: {
    title: "Albin & Greeshma are getting married",
    description: "Monday, 28 December 2026 · St Mary's Lalam Church, Pala. Kindly RSVP.",
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "Albin and Greeshma" }],
    type: "website",
  },
  twitter: { card: "summary_large_image", images: ["/images/og.jpg"] },
};

export const viewport: Viewport = {
  themeColor: "#faf7f1",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${pinyon.variable} ${cormorant.variable} ${cinzel.variable} intro-lock`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
