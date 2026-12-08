import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { SyncProvider } from "@/components/system/sync-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mahjong Score Tracker",
  description:
    "Pencatat skor dan pembayaran Hong Kong Mahjong untuk meja fisik.",
};

export const viewport: Viewport = {
  themeColor: "#16834a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        <SyncProvider />
        {children}
      </body>
    </html>
  );
}
