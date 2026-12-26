import type { Metadata, Viewport } from "next";
import { Gabarito, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";

const sans = Gabarito({ variable: "--sans", subsets: ["latin", "latin-ext"] });
const mono = Spline_Sans_Mono({ variable: "--mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Field guide",
  description: "Learn to build software and products by playing with how they work.",
  authors: [{ name: "Osho Chamoli", url: "https://github.com/oshochamoli" }],
  creator: "Osho Chamoli",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
