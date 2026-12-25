import type { Metadata, Viewport } from "next";
import { Open_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { Embers } from "@/components/Embers";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { HideOnTv } from "@/components/HideOnTv";
import { TaalEn } from "@/components/TaalEn";
import { vertaal } from "@/lib/i18n";

const openSans = Open_Sans({ subsets: ["latin", "latin-ext"], style: ["normal", "italic"], axes: ["wdth"], variable: "--font-open-sans" });

const site = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const generateStaticParams = () => [{ lang: "nl" }, { lang: "en" }];

export async function generateMetadata(): Promise<Metadata> {
  const { t, taal } = await vertaal();
  return {
    metadataBase: new URL(site ? `https://${site}` : "http://localhost:3000"),
    title: { default: "Del Fuego Pinball Weert", template: "%s | Del Fuego Pinball" },
    description: t("Flipperkasten en flippertoernooien in Weert. Bekijk de agenda, meld je aan en volg de stand live."),
    openGraph: { siteName: "Del Fuego Pinball", locale: taal === "en" ? "en_GB" : "nl_NL", type: "website" },
  };
}

export const viewport: Viewport = { themeColor: "#0d0a09", viewportFit: "cover" };

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  if (!["nl", "en"].includes((await params).lang)) notFound();
  const { t, taal } = await vertaal();
  const page = (
    <>
      <HideOnTv><Embers /></HideOnTv>
      <a href="#inhoud" className="print:hidden knop knop-vuur fixed left-3 top-3 z-50 -translate-y-24 focus:translate-y-0">{t("Naar de inhoud")}</a>
      <Header />
      <main id="inhoud" className="flex-1">{children}</main>
      <Footer />
    </>
  );
  return (
    <html lang={taal} data-scroll-behavior="smooth" className={openSans.variable}>
      <body className="flex min-h-dvh flex-col">{taal === "en" ? <TaalEn>{page}</TaalEn> : page}</body>
    </html>
  );
}
