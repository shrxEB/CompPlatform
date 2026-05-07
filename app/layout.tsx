import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from 'next/link';
import { Database, LineChart, Scale, PlusCircle } from 'lucide-react';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "CompPlatform | Structured Compensation Data",
  description: "A highly structured, queryable compensation platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} min-h-screen bg-slate-950 text-slate-50 flex flex-col antialiased selection:bg-indigo-500/30`}>
        <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              <Database className="w-6 h-6 text-indigo-400" />
              CompPlatform
            </Link>
            <nav className="flex gap-6 text-sm font-medium text-slate-300">
              <Link href="/" className="hover:text-white transition-colors flex items-center gap-2">
                <LineChart className="w-4 h-4" /> Salaries
              </Link>
              <Link href="/compare" className="hover:text-white transition-colors flex items-center gap-2">
                <Scale className="w-4 h-4" /> Compare Offers
              </Link>
              <Link href="/add" className="hover:text-white transition-colors flex items-center gap-2">
                <PlusCircle className="w-4 h-4" /> Add Salary
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
