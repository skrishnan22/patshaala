import type { Metadata } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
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
  title: "Paatshala - Friendly Local Video Lessons",
  description: "Create educational video lessons in Indian languages with AI",
  openGraph: {
    title: "Paatshala - Friendly Local Video Lessons",
    description: "Create educational video lessons in Indian languages with AI",
    url: "https://patshaala.vercel.app",
    siteName: "Paatshala",
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 2732,
        height: 1536,
        alt: "Paatshala - Freshly Baked Video Lessons",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Paatshala - Friendly Local Video Lessons",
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
      <body className={`${fraunces.variable} ${dmSans.variable} font-sans bg-[#3b82f6] antialiased`}>
        {children}
      </body>
    </html>
  );
}
