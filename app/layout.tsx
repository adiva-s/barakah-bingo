import type { Metadata } from "next";
import "./globals.css";
import localFont from "next/font/local";
import { Plus_Jakarta_Sans } from "next/font/google";

const tnrCondensed = localFont({
  src: "./fonts/Times New Roman MT Condensed.woff",
  variable: "--font-tnr-condensed",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Barakah Bingo",
  description: "A gentle weekly barakah bingo board.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${jakarta.variable} ${tnrCondensed.variable}`}>
      <body className="[font-family:var(--font-jakarta)] antialiased">
        {children}
      </body>
    </html>
  );
}