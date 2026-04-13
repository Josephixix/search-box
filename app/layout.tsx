import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Search Box",
  description:
    "A research chat system with AI answers, YouTube recommendations, and journal references.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
