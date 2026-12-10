import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { GeistSerifRegular } from "geist/font/serif/regular";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Troupe — a named cast",
  description:
    "People, animals, and seed-based shaders for product UI. Still in a list, live when you ask.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${GeistSans.variable} ${GeistMono.variable} ${GeistSerifRegular.variable} overflow-x-clip font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
