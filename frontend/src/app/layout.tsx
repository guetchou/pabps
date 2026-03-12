// =============================================================================
// PABPS — Root Layout (app/layout.tsx)
// =============================================================================

import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "@/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.pabps.cg"),
  title: {
    default: "Port Autonome de Brazzaville et Ports Secondaires — PABPS",
    template: "%s — PABPS",
  },
  description:
    "Portail institutionnel officiel du Port Autonome de Brazzaville et Ports Secondaires. Informations sur les missions, services, publications et actualités du PABPS.",
  keywords: [
    "PABPS",
    "Port Autonome de Brazzaville",
    "ports Congo",
    "logistique fluviale",
    "Congo Brazzaville",
    "port fluvial",
  ],
  authors: [{ name: "PABPS" }],
  creator: "Port Autonome de Brazzaville et Ports Secondaires",
  publisher: "PABPS",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "fr_CG",
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.pabps.cg",
    siteName: "Port Autonome de Brazzaville et Ports Secondaires",
    title: "PABPS — Portail Institutionnel",
    description:
      "Portail institutionnel officiel du Port Autonome de Brazzaville et Ports Secondaires.",
    images: [
      {
        url: "/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "PABPS — Port Autonome de Brazzaville et Ports Secondaires",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@PABPS_Congo",
    creator: "@PABPS_Congo",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/images/logo-pabps.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-touch-icon.png",
    shortcut: "/favicon.ico",
  },
  alternates: {
    canonical: process.env.NEXT_PUBLIC_SITE_URL,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0A2342",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className={inter.variable}>
      <body suppressHydrationWarning>
        {/* Skip link pour accessibilité clavier */}
        <a href="#main-content" className="skip-link">
          Aller au contenu principal
        </a>
        {children}
      </body>
    </html>
  );
}
