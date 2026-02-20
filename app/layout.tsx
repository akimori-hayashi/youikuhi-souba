import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "養育費相場計算ツール",
  description: "裁判所の算定表に基づいて養育費の月額相場を計算できるツールです。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
