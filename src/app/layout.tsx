import type { Metadata } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://patshaala.vercel.app"),
  title: "Patshaala - Friendly Local Video Lessons",
  description: "Create educational video lessons in Indian languages with AI",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
    ],
    shortcut: ["/favicon.ico"],
  },
  openGraph: {
    title: "Patshaala - Friendly Local Video Lessons",
    description: "Create educational video lessons in Indian languages with AI",
    url: "https://patshaala.vercel.app",
    siteName: "Patshaala",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 2732,
        height: 1536,
        alt: "Patshaala - Freshly Baked Video Lessons",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Patshaala - Friendly Local Video Lessons",
    description: "Create educational video lessons in Indian languages with AI",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        className={`${fraunces.variable} ${dmSans.variable} font-sans bg-[#3b82f6] antialiased`}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
