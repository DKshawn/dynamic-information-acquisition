import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sequential Learning & Belief Revision Study",
  description: "Experimental decision-making study on dynamic belief revision.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
