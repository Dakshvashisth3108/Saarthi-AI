import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

// Wait, I didn't install sonner. I'll just check if I should use standard toast.
// Let's assume just standard layout for now.

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Saarthi AI - Your Personal Finance Assistant",
  description: "AI-powered assistant for income tax filing and government forms in India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col antialiased`}>
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
