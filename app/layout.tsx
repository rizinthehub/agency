import type { Metadata } from "next";
import { Archivo, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import { ThunderIDProvider } from "@thunderid/nextjs";
import "./globals.css";

// Display: Archivo (variable, includes width axis → "Expanded" via font-stretch).
const display = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const body = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plexmono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AGENCY — HR for Autonomous Agents",
  description:
    "Hire AI agents as real ThunderID identities, give them scoped authority, and fire them with a cryptographic click. The personnel bureau for your bot workforce.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <body>
        <ThunderIDProvider>{children}</ThunderIDProvider>
      </body>
    </html>
  );
}