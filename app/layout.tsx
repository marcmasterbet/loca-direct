import BandeauBonsPlans from '@/components/site/BandeauBonsPlans'
import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import type { Viewport } from "next";
import BandeauCookies from "@/components/site/BandeauCookies";
import SiteFooter from "@/components/site/SiteFooter";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#5534e8",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.loca-direct.fr"),
  title: {
    default: "Location vacances en direct sans commission",
    template: "%s | LocaDirect",
  },
  description:
    "Maisons, appartements et gîtes en France, loués par leurs propriétaires. Chien accepté. Écrivez directement sur WhatsApp, sans commission ni frais.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "LocaDirect",
    title: "Location vacances en direct, sans commission | LocaDirect",
    description: "Location de vacances en direct avec le propriétaire, sans commission. Maisons, gîtes, chien accepté, contact WhatsApp.",
    url: "https://www.loca-direct.fr",
  },
  // Sans titre ni description ici : chaque page garde les siens (repris de son openGraph)
  twitter: {
    card: "summary_large_image",
  },
  robots: {
    index: true,
    follow: true,
  },
  verification: {
    google: 'LSycZNSAAZpW2aR1hGhZhbcjRplhAoorX5M',
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" className={`${jakarta.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-white">
        {/* Bandeau des bons plans déjà fermé : on le cache avant l'affichage, pour que la page ne bouge pas */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('ld_bandeau_bons_plans')==='1')document.documentElement.classList.add('sans-bandeau')}catch(e){}",
          }}
        />
        {/* Identité du site pour Google : les recherches « loca direct », « location direct.fr »… mènent ici */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: 'LocaDirect',
                alternateName: ['Loca Direct', 'loca-direct.fr', 'Location Direct', 'Location en direct avec le propriétaire'],
                url: 'https://www.loca-direct.fr/',
              },
              {
                '@context': 'https://schema.org',
                '@type': 'Organization',
                name: 'LocaDirect',
                alternateName: 'Loca Direct',
                url: 'https://www.loca-direct.fr/',
                logo: 'https://www.loca-direct.fr/icon.png',
                email: 'contact@seokraft.fr',
              },
            ]),
          }}
        />
        <a href="#contenu" className="lien-evitement">
          Aller au contenu
        </a>
        <BandeauBonsPlans />
        <div className="flex-1">{children}</div>

        <SiteFooter />
        <BandeauCookies />
      </body>
    </html>
  );
}
