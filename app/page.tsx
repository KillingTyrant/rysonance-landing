import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import voidMonster from "@/assets/landing/void-monster.webp";
import { AwakeningTitle } from "@/components/landing/awakening-title";
import { DisplayWord } from "@/components/landing/display-word";
import { ExploreSection } from "@/components/landing/explore-section";
import { FaqSection } from "@/components/landing/faq-section";
import { RoundLink } from "@/components/landing/round-link";
import { FAQS } from "@/components/landing/faqs";
import { HeroSlider } from "@/components/landing/hero-slider";
import { SlideStack } from "@/components/landing/slide-stack";
import { NARROW, WRAP } from "@/components/landing/wrap";
import { Navbar } from "@/components/layout/navbar";
import { LiveWishlistForm } from "@/components/live-wishlist-form";
import { GoogleTag } from "@/components/analytics/google-tag";
import type { LANDING_FORMS } from "./wishlist/form";
import { SOCIAL } from "@/components/layout/social";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "./site";

// canonical: le varianti con utm o con l'esito dell'iscrizione sono la stessa pagina
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

// JSON-LD per Google e per le IA. Solo cose che sono già scritte sulla pagina.
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      // collega i profili social al sito
      sameAs: Object.values(SOCIAL),
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
      inLanguage: "it-IT",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: SITE_TITLE,
      description: SITE_DESCRIPTION,
      inLanguage: "it-IT",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#game` },
      primaryImageOfPage: `${SITE_URL}/opengraph-image.jpg`,
    },
    {
      "@type": "Game",
      "@id": `${SITE_URL}/#game`,
      name: SITE_NAME,
      url: SITE_URL,
      image: `${SITE_URL}/opengraph-image.jpg`,
      description:
        "Il gioco di ruolo da tavolo che abbatte le barriere di ingresso con un’esperienza digitale facile, profonda ed intuitiva: un gioco connesso, in cui le azioni di ogni party influenzano un mondo di gioco condiviso tra tutti i party.",
      genre: ["Gioco di ruolo da tavolo", "GdR"],
      inLanguage: "it",
      audience: {
        "@type": "PeopleAudience",
        audienceType: "Chi vuole iniziare a giocare di ruolo da tavolo",
      },
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#domande`,
      url: `${SITE_URL}/#domande`,
      inLanguage: "it-IT",
      isPartOf: { "@id": `${SITE_URL}/#webpage` },
      mainEntity: FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: { "@type": "Answer", text: faq.answer },
      })),
    },
  ],
};

// Il mostro a tutta larghezza: className decide quale pezzo si vede.
// suppressHydrationWarning perché iubenda aggiunge data-cmp-info alle img.
function Monster({
  className,
  alt = "",
  sizes = "100vw",
}: {
  className: string;
  alt?: string;
  sizes?: string;
}) {
  return (
    <Image
      src={voidMonster}
      alt={alt}
      fill
      sizes={sizes}
      suppressHydrationWarning
      className={className}
    />
  );
}

// Lo sfondo di Esplora c'è solo con wide:, altrove è nascosto.
// Con un semplice 100vw Next in dev si lamenta.
const WIDE_ONLY_SIZES = "(min-width: 48rem) and (min-aspect-ratio: 1/1) 100vw, 1px";

// Quanto sale il mostro mentre scorre Esplora (parallasse). Al massimo 30svh,
// ma deve restare posto per la frase sul mostro: 0.18 è più o meno l'altezza
// della frase su due righe, con un po' di margine. Lo 0.9 lo rallenta un po'.
// Se cambia la frase va ricontrollato lo 0.18.
const MONSTER_DRIFT_MAX =
  "calc(0.9 * max(0px, min(30svh, var(--monster-h) - 100svh - 25cqw - min(100cqw - 2.5rem, 80rem) * 0.18)))";

// altezza del mostro a tutta larghezza
const MONSTER_HEIGHT = `${(voidMonster.height / voidMonster.width) * 100}cqw`;

// Home. È statica, solo i form arrivano in streaming (vedi LiveWishlistForm).
export default function Home({ searchParams }: PageProps<"/">) {
  const form = (origin: (typeof LANDING_FORMS)[number]) => (
    <LiveWishlistForm origin={origin} searchParams={searchParams} />
  );

  return (
    <>
      {/*
        * JSON-LD. Escape di "<" come suggerisce la doc di Next.
        * suppressHydrationWarning: iubenda ci aggiunge data-cmp-info.
        */}
      <script
        type="application/ld+json"
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(STRUCTURED_DATA).replace(/</g, "\\u003c"),
        }}
      />

      {/* fuori dal main: SlideStack lavora sui figli diretti */}
      <Navbar />

      {/* sezioni impilate, vedi slide-stack. Il nero si vede solo dietro quella che si rimpicciolisce */}
      <SlideStack className="flex flex-1 flex-col bg-black font-sans">
        {/* Hero */}
        <section className="relative flex min-h-svh flex-col overflow-hidden bg-[#020817] text-white lg:block lg:bg-burgundy">
          {/*
            * Mobile e tablet: la tavola si aggancia al centro dello spazio tra
            * navbar e titolo (il teschio è al 55%), larga 130% e sfumata in
            * fondo nel blu di Esplora.
            * Desktop: colonna destra al 42%, così resta aria vicino al testo.
            */}
          <div className="relative mt-16 min-h-40 flex-1 lg:static lg:m-0 lg:min-h-0">
            <div
              style={{ "--skull": "55%" } as CSSProperties}
              className="absolute top-1/2 left-1/2 isolate aspect-[1000/1396] w-[130%] -translate-x-1/2 -translate-y-(--skull) [mask-image:linear-gradient(to_bottom,#000_75%,transparent)] lg:inset-y-0 lg:right-0 lg:left-auto lg:aspect-auto lg:w-[42%] lg:translate-none lg:[mask-image:none]"
            >
              {/* isolate: gli z-index dello slider restano sotto il testo */}
              <HeroSlider />
            </div>
          </div>

          {/*
            * Mobile: testo e form sopra la tavola, con un fondo sfumato per
            * leggerli. Desktop: metà sinistra; la riga sopra è 1.6fr perché il
            * blocco sta un po' sotto il centro.
            */}
          <div
            className={`${WRAP} relative z-10 pb-10 before:pointer-events-none before:absolute before:inset-x-0 before:-top-24 before:bottom-0 before:-z-10 before:bg-[linear-gradient(to_bottom,transparent_0%,rgb(2_8_23/0.75)_6rem,#020817_75%)] lg:grid lg:min-h-svh lg:grid-cols-2 lg:grid-rows-[1.6fr_auto_auto_1fr] lg:gap-x-12 lg:pt-16 lg:before:hidden`}
          >
            {/* da sm si allarga a 44rem, così il blocco è più basso */}
            <div className="mx-auto w-full max-w-md text-center sm:max-w-[44rem] lg:col-start-1 lg:row-start-2 lg:mx-0 lg:max-w-none lg:text-left">
              <h1 className="text-[2.375rem] leading-[0.95] font-extrabold text-balance sm:text-[3.25rem] lg:leading-[0.92]">
                {/* &nbsp; per non spezzare "gioco di ruolo" */}
                L’<span className="text-gold">epicità</span> del
                gioco&nbsp;di&nbsp;ruolo{" "}
                <span className="text-gold">senza gli attriti</span> del
                gioco&nbsp;di&nbsp;ruolo.
              </h1>
              <p className="mt-5 text-[18.75px] leading-snug text-pretty text-white/80 lg:text-[1.328125rem] lg:leading-[1.1]">
                Rysonance è il gioco di ruolo da tavolo che abbatte le barriere di
                ingresso con un’esperienza digitale facile, profonda ed intuitiva.
                Che tu sia un principiante o un veterano, puoi vivere un’avventura
                in un gioco connesso dove le tue azioni e quelle dei tuoi amici
                influenzano il mondo di gioco.
              </p>
            </div>

            <div className="mx-auto mt-8 w-full max-w-md lg:col-start-1 lg:row-start-3 lg:mx-0 lg:mt-14 lg:max-w-[22rem]">
              {form("hero")}
            </div>
          </div>
        </section>

        {/*
          * Esplora + Eco + COMBATTI: per SlideStack è una sezione sola.
          * Su wide il mostro parte da Esplora e continua qui sotto senza
          * giunte; su mobile esce dal blu con una sfumatura.
          * Le misure sono in cqw sulla sezione e non sulla finestra, perché su
          * Windows la scrollbar sfaserebbe i due pezzi del mostro.
          */}
        <section
          id="eco"
          className="@container bg-paper text-ink"
          style={
            {
              "--monster-h": MONSTER_HEIGHT,
              "--monster-ratio": `${voidMonster.width} / ${voidMonster.height}`,
              "--monster-drift-max": MONSTER_DRIFT_MAX,
            } as CSSProperties
          }
        >
          <ExploreSection
            form={form("esplora")}
            backdrop={
              <Monster className="object-cover object-top" sizes={WIDE_ONLY_SIZES} />
            }
          />

          {/*
            * -mt-0.5 e +2px coprono la giunta col pezzo di sopra. Si toglie il
            * drift del parallasse, così i due pezzi combaciano.
            * overflow-clip e non hidden: con hidden diventa uno scroll container
            * e l'animazione della frase si misurerebbe su di lui.
            */}
          <div className="relative aspect-(--monster-ratio) w-full overflow-clip wide:-mt-0.5 wide:aspect-auto wide:h-[max(0px,calc(var(--monster-h)_-_100svh_-_var(--monster-drift,0px)_+_2px))]">
            <Monster
              alt="Il Void Monster, una creatura scura coperta di occhi e con una fila di denti affilati."
              className="object-cover object-bottom"
            />
            {/* mobile: il mostro esce dal blu */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#020817_0%,transparent_45%)] wide:hidden" />
            {/* la frase sta nella parte libera del mostro, sopra i denti (gli ultimi 25cqw) */}
            <div className="absolute inset-x-0 top-0 bottom-[25cqw] flex items-center justify-center px-5 text-center">
              <AwakeningTitle />
            </div>
          </div>

          <div className={`${WRAP} pt-8 text-center`}>
            <h2 className="text-[clamp(2.75rem,7.5vw,6.75rem)] leading-none font-extrabold">
              Scatena gli Eco
            </h2>
            <p className="mx-auto mt-8 max-w-[clamp(34rem,62vw,56rem)] text-[1.375rem] leading-[1.2] text-pretty text-ink/80 lg:mt-10 lg:text-[1.75rem] lg:leading-[1.15]">
              Stai giocando, hai appena lanciato un dado e la serie delle tue
              azioni, unita a quelle del party, ha influenzato il mondo di
              gioco. L’Eco sta arrivando a tutti gli altri party nel mondo.
              Ecco come il sistema Eco genera spunti di trama, cambiamenti alle
              regole ed evoluzioni delle creature di gioco.{" "}
              {/* la chiusa va a capo tutta intera */}
              <span className="whitespace-nowrap">Questa sì che è magia.</span>
            </p>
            <div className="mt-8 lg:mt-10">
              <RoundLink to="iscriviti">Scopri di più</RoundLink>
            </div>
          </div>
          <DisplayWord word="COMBATTI" className="mt-28 text-[#d7d7d7] md:mt-40 lg:mt-60" />
        </section>

        {/* Iscrizione */}
        <section className="bg-coal text-white">
          <FaqSection />
          <div
            className={`${WRAP} ${NARROW} grid gap-10 pt-16 md:grid-cols-[1fr_22rem] md:items-start md:gap-12 lg:pt-40`}
          >
            {/* qui porta "Scopri di più" degli Eco */}
            <h2
              id="iscriviti"
              tabIndex={-1}
              className="max-w-[13em] text-[31px] leading-[0.97] font-extrabold outline-none lg:text-[2.625rem] lg:leading-[0.95]"
            >
              Ricevi gli aggiornamenti sullo sviluppo del mondo di Rysonance.
            </h2>
            <div className="w-full max-w-md">
              {form("immagina")}
            </div>
          </div>
          <DisplayWord word="IMMAGINA" className="mt-16 text-[#282828] lg:mt-32" />
        </section>
      </SlideStack>
      <GoogleTag />
    </>
  );
}
