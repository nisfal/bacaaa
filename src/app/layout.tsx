import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "bacaaa | Dynamic Assessment Engine",
    template: "%s | bacaaa",
  },
  description:
    "Platform asesmen dinamis bacaaa untuk simulasi CPNS CAT, tes psikologi DISC & Kraepelin, serta asesmen perkembangan anak dengan dukungan B2C dan B2B multi-tenant.",
  openGraph: {
    title: "bacaaa | Dynamic Assessment Engine",
    description:
      "Satu mesin asesmen dinamis untuk CPNS CAT, psikotes, dan observasi edukasi anak.",
    images: ["/brand/bacaaa-logo.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
