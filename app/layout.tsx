import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RPS Game with Login",
  description: "Rock Paper Scissors with Next.js, Node.js API, JWT, and MongoDB",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
