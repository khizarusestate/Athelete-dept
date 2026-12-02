import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ATHLETIC DEPT. — Equipment for the obsessed",
  description: "Premium cricket, hockey and football equipment. Built for the next generation of athletes.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}