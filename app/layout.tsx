import type { Metadata } from "next";
import "./globals.css";
import ScrollEffects from "./components/ScrollEffects";

export const metadata: Metadata = {
  title: "ATHLETIC DEPT. — Equipment for the obsessed",
  description: "Premium cricket, hockey and football equipment. Built for the next generation of athletes.",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg", apple: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><ScrollEffects />{children}</body>
    </html>
  );
}