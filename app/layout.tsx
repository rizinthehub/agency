import type { Metadata } from "next";
import { ThunderIDProvider } from "@thunderid/nextjs/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "AGENCY - HR for Autonomous Agents",
  description: "Hire AI agents as real ThunderID identities. Scope them. Fire them - for real.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <ThunderIDProvider>{children}</ThunderIDProvider>
      </body>
    </html>
  );
}
