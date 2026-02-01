import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SongSense — AI Music Analysis",
  description: "Drop a song. Get a review. Play a game while you wait.",
  keywords: ["music", "ai", "analysis", "review", "album", "song"],
  openGraph: {
    title: "SongSense — AI Music Analysis",
    description: "Drop a song. Get a review. Play a game while you wait.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  );
}
