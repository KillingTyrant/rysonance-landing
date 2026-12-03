import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { GOOGLE_TAG_SETUP } from "@/components/analytics/google-ads";
import { Footer } from "@/components/layout/footer";
import "./globals.css";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "./site";

// Cabinet Grotesk variabile (100-900): un file solo per tutti i pesi.
const cabinet = localFont({
  src: "../assets/fonts/CabinetGrotesk-Variable.woff2",
  weight: "100 900",
  variable: "--font-cabinet",
});

// Sprat Condensed: Thin per COMBATTI/IMMAGINA, Light per la frase sul mostro
// e i nomi dei popoli (più piccoli, hanno bisogno di più peso). Uso i due statici perché il variabile
// ha assi non standard che font-weight non raggiunge.
// preload false: in alto c'è solo il nome del popolo nello slider, e solo da desktop.
const sprat = localFont({
  src: [
    { path: "../assets/fonts/Sprat-CondensedThin.woff2", weight: "100" },
    { path: "../assets/fonts/Sprat-CondensedLight.woff2", weight: "300" },
  ],
  variable: "--font-sprat",
  preload: false,
});

// Metadata comuni. Il canonical lo mette ogni pagina.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Google le ignora, ma altri motori le leggono ancora
  keywords: [
    "gioco di ruolo da tavolo",
    "GdR",
    "come iniziare a giocare di ruolo",
    "giochi di ruolo per principianti",
    "gioco di ruolo online",
    "gioco di ruolo con app",
    "Rysonance",
  ],
  category: "games",
  openGraph: {
    type: "website",
    locale: "it_IT",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  // anteprime grandi e snippet completi (anche per le risposte AI di Google)
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  // colore della barra del browser su mobile
  themeColor: "#3f0517",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="it"
      className={`${cabinet.variable} ${sprat.variable} h-full antialiased`}
    >
      <head>
        {/* il widget di iubenda scarica il banner da qui, apriamo la connessione prima */}
        <link rel="preconnect" href="https://cdn.iubenda.com" />
        {/*
          * Lo snippet di iubenda deve essere sincrono e nell'HTML del server,
          * sennò la loro verifica non lo trova e il blocco automatico non
          * funziona. suppressHydrationWarning perché inserisce core-it.js
          * prima dell'idratazione.
          */}
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script
          type="text/javascript"
          src="https://embeds.iubenda.com/widgets/4ea21609-1c76-4e60-8134-efb44dfc2113.js"
          suppressHydrationWarning
        />
      </head>
      <body className="flex min-h-full flex-col">
        {/*
          * gtag e il consenso di riserva, prima di tutto il resto della pagina
          * (perché non nell'head: vedi google-ads.ts). Niente finché non c'è
          * l'ID di Google Ads.
          */}
        {GOOGLE_TAG_SETUP && (
          <script
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: GOOGLE_TAG_SETUP }}
          />
        )}
        {children}
        <Footer />
        <Script
          id="iubenda-core"
          src="https://cdn.iubenda.com/iubenda.js"
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
