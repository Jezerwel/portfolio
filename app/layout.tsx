import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { Flood } from "@/components/flood";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo" });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const description =
  "Full-stack developer in Iloilo City, Philippines. Projects in TypeScript, React, Next.js, PostgreSQL, Rust and embedded C++.";

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: { default: "Jezerwel Griño, full-stack developer", template: "%s | Jezerwel Griño" },
  description,
  alternates: host ? { canonical: "./" } : undefined,
  openGraph: { type: "website", url: host && "./", siteName: "Jezerwel Griño", images: [{ url: "/share.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#e5eaea" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} data-scroll-behavior="smooth">
      <body className="font-sans">
        {children}
        <Flood />
      </body>
    </html>
  );
}
