import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "URL Shortener with QR Codes - Short, Track, Manage Links",
  description: "Professional URL shortener with QR code generation, click tracking, custom aliases, and link management. Shorten your URLs, generate QR codes, and track performance.",
  keywords: ["URL shortener", "link shortener", "QR code generator", "click tracking", "analytics", "bitly alternative"],
  authors: [{ name: "URL Shortener Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "URL Shortener with QR Codes - Professional Link Management",
    description: "Shorten URLs, generate QR codes, track clicks, and manage your links with our powerful URL shortener",
    url: "https://chat.z.ai",
    siteName: "URL Shortener",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "URL Shortener with QR Codes - Professional Link Management",
    description: "Shorten URLs, generate QR codes, track clicks, and manage your links with our powerful URL shortener",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
