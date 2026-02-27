import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "CryptoVision AI",
  description: "Advanced Crypto Analysis Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
