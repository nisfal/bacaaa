import type { Metadata, Viewport } from "next";
import { Figtree, Geist_Mono, Gloock } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const gloock = Gloock({
  variable: "--font-gloock",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#E9C9A6",
};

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
    <html
      lang="id"
      className={`${gloock.variable} ${figtree.variable} ${geistMono.variable}`}
    >
      <body className="min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-[#1B1814] focus:px-5 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-[#FFF4E6] focus-ring-wayfarer"
        >
          Langsung ke konten utama
        </a>
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </body>
    </html>
  );
}
