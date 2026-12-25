import type { Metadata, Viewport } from "next";
import { Open_Sans } from "next/font/google";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Letters } from "@/components/Letters";

const openSans = Open_Sans({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], axes: ["wdth"], variable: "--font-open-sans" });

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(site ? `https://${site}` : "http://localhost:3000"),
  title: { default: "Del Fuego Pinball Weert", template: "%s | Del Fuego Pinball" },
  description: "Flipperkasten en flippertoernooien in Weert. Bekijk de agenda, meld je aan en volg de stand live.",
  openGraph: { siteName: "Del Fuego Pinball", locale: "nl_NL", type: "website" },
};

export const viewport: Viewport = { themeColor: "#070403", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" data-scroll-behavior="smooth" className={openSans.variable}>
      <body className="flex min-h-dvh flex-col">
        <a href="#inhoud" className="print:hidden knop knop-vuur fixed left-3 top-3 z-50 -translate-y-24 focus:translate-y-0">Naar de inhoud</a>
        <Letters>
          <Header />
          <main id="inhoud" className="flex-1">{children}</main>
          <Footer />
        </Letters>
      </body>
    </html>
  );
}
