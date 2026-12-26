import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tech Job Market Index",
  description:
    "Weekly open tech jobs (TrueUp), plus JOLTS and Indeed job postings vs. CS bachelor's degrees",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">{children}</body>
    </html>
  );
}
