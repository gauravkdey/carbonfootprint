import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CarbonWise — AI-Powered Carbon Footprint Tracker",
  description:
    "Track, analyze, and reduce your carbon footprint with AI-powered insights. Join the sustainability movement with CarbonWise.",
  keywords: [
    "carbon footprint",
    "sustainability",
    "climate change",
    "emissions tracker",
    "AI recommendations",
    "green living",
  ],
  authors: [{ name: "CarbonWise" }],
  openGraph: {
    title: "CarbonWise — AI-Powered Carbon Footprint Tracker",
    description:
      "Track, analyze, and reduce your carbon footprint with AI-powered insights.",
    type: "website",
  },
};

import { Providers } from "./providers";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
