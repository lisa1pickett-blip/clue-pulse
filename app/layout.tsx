import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clue Pulse — AEO Citation Monitor",
  description:
    "Track where the LLMs recommend Clue across women's health queries. Share-of-voice monitoring for answer engine optimisation.",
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
