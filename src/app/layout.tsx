import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "売上ダッシュボード",
  description: "店舗の売上を見える化するダッシュボードアプリ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-100 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-4">
            <Link href="/" className="whitespace-nowrap text-base font-bold tracking-tight sm:text-lg">
              📊 売上ダッシュボード
            </Link>
            <nav className="flex shrink-0 gap-0.5 text-xs font-medium sm:gap-1 sm:text-sm">
              <Link href="/" className="whitespace-nowrap rounded-md px-2 py-1.5 hover:bg-slate-100 sm:px-3">
                ダッシュボード
              </Link>
              <Link href="/entry" className="whitespace-nowrap rounded-md px-2 py-1.5 hover:bg-slate-100 sm:px-3">
                売上入力
              </Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
