import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Inflow AI Chat",
  description: "AI chatting pour noter les infos et adapter les scripts",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
