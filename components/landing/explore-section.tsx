"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from "react";
import Image from "next/image";
import immaginazione from "@/assets/landing/esplora-immaginazione.webp";
import mondoCondiviso from "@/assets/landing/esplora-mondo-condiviso.webp";
import multipiattaforma from "@/assets/landing/esplora-multipiattaforma.webp";
import sistemaDiGioco from "@/assets/landing/esplora-sistema-di-gioco.webp";
import { PHONE } from "./breakpoints";
import { pageTop } from "./page-top";
import { WRAP } from "./wrap";

// Le quattro voci, nell'ordine in cui si accendono. Solo arte nostra: le
// immagini di prova dell'app vanno tolte prima di fare gli screenshot.
// Il box prende le proporzioni dell'immagine di "immaginazione" (1080×1382),
// così quella entra tutta. Le altre esportatele uguali, sennò object-cover taglia.
const ITEMS = [
  {
    title: "Il digitale al servizio dell’immaginazione",
    image: immaginazione,
    alt: "La scheda dell’eroe Koren nell’app di Rysonance su uno smartphone, accanto alla sagoma di una creatura cornuta con un occhio rosso, e la scritta «Immagina».",
  },
  {
    title: "Un mondo condiviso tra tutti i giocatori",
    image: mondoCondiviso,
    alt: "La creazione dell’eroe nell’app su uno smartphone: la scelta della specie e della razza, con il bonus della razza Eruscal, su un’illustrazione rossa e la scritta «Condividi».",
  },
  {
    title: "Esperienza multipiattaforma",
    image: multipiattaforma,
    alt: "La stessa partita nell’app su smartphone, tablet e portatile: la mappa a esagoni e la scena narrata, con la scritta «Gioca ovunque».",
  },
  {
    title: "Un sistema di gioco unico",
    image: sistemaDiGioco,
    alt: "Pagine del regolamento di Rysonance: la scheda della razza Gata-Ari, i talenti di una Via e un albero dei talenti, con la scritta «Migliora».",
  },
] as const;

// sizes: ogni elenco di carte esiste solo da un lato dei 48rem, dall'altro è
// nascosto. suppressHydrationWarning perché iubenda mette data-cmp-info sulle img.
function CardImage({
  item,
  sizes,
}: {
  item: (typeof ITEMS)[number];
  sizes: string;
}) {
  return (
    <Image
      src={item.image}
      alt={item.alt}
      fill
      sizes={sizes}
      suppressHydrationWarning
      className="object-cover"
    />
  );
}

// cambiando l'immagine di "immaginazione" il box la segue
const BOX_RATIO = `${immaginazione.width} / ${immaginazione.height}`;

// niente fondo né bordo, stesso raggio del riquadro delle FAQ
const BOX = "relative aspect-(--box-ratio) overflow-hidden rounded-[1.25rem]";

// telefono: largo quanto la colonna (max 30,5rem)
const PHONE_SIZES = "(min-width: 48rem) 1px, min(calc(100vw - 2.5rem), 30.5rem)";
// da tablet: max 26rem
const CARD_SIZES = "(min-width: 48rem) 26rem, 1px";

// quanto si scorre per ogni voce, in altezze di schermo
const STEP = 0.5;

// La voce accesa cresce, così si capisce che segue lo scroll. È uno scale e non
// una misura del font, quindi non sposta le altre voci né la linea. Su tablet il
// testo va a capo all'83% (1/1,2) perché, ingrandito, resti nella colonna.
const GROW = "scale-120";

// Di quanto sale il mostro mentre la sezione è ferma (il massimo lo decide
// app/page.tsx). Il pezzo sotto la sezione parte più in basso dello stesso
// tratto, così alla fine combaciano. Senza JS o con movimento ridotto sta fermo.
const DRIFT_ON = "var(--monster-drift-max, 0px)";

const subscribePhone = (onChange: () => void) => {
  const query = window.matchMedia(PHONE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
// sul server non sappiamo se è un telefono: il primo disegno è uguale lo stesso,
// l'impaginazione la fanno le classi md:
const usePhone = () =>
  useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );

// «Esplora»: la sezione resta ferma mentre si scorre, la linea oro scende, la
// voce corrente si accende e l'immagine cambia in dissolvenza. L'idea è la demo
// GSAP "lateral pin indicator", ma senza GSAP: uno sticky dentro una sezione
// alta 100svh più mezzo schermo per voce. Lo scroll muove la linea direttamente
// sul DOM, React rirenderizza solo quando cambia la voce.
//
// Telefono: niente sticky, le carte una sotto l'altra col loro titolo.
// Tablet: due colonne uguali, le voci possono andare a capo.
// Desktop: colonna del testo di 30rem, misurata perché la voce più lunga stia su
// una riga anche accesa. Se cambiano le voci, va rimisurata.
//
// form arriva già pronto dalla pagina (è un server component).
// backdrop è il Void Monster dietro, solo sugli schermi orizzontali (wide:).
export function ExploreSection({
  form,
  backdrop,
}: {
  form: ReactNode;
  backdrop?: ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const track = useRef<HTMLSpanElement>(null);
  const firstBaseline = useRef<HTMLSpanElement>(null);
  const lastBaseline = useRef<HTMLSpanElement>(null);
  const monster = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const phone = usePhone();
  const count = ITEMS.length;
  // sul telefono non c'è avanzamento: sempre la prima voce
  const shown = phone ? 0 : active;

  useEffect(() => {
    const el = section.current;
    const pinned = frame.current;
    const bar = fill.current;
    const line = track.current;
    const first = firstBaseline.current;
    const last = lastBaseline.current;
    if (phone || !el || !pinned || !bar || !line || !first || !last) return;

    // Dove inizia e finisce la linea, in frazioni della guida: dalla linea di
    // base della prima voce a quella dell'ultima. Misurate sul testo vero, così
    // tornano anche quando una voce va a capo.
    const ends = () => {
      const box = line.getBoundingClientRect();
      if (box.height <= 0) return [1 / count, 1];
      const at = (mark: HTMLElement) =>
        (mark.getBoundingClientRect().bottom - box.top) / box.height;
      return [at(first), at(last)];
    };

    // il drift va su #eco perché vale anche per il pezzo di mostro sotto la sezione
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const backdropLayer = monster.current;
    const eco = el.parentElement;
    const setDrift = () => {
      if (still.matches) eco?.style.removeProperty("--monster-drift");
      else eco?.style.setProperty("--monster-drift", DRIFT_ON);
    };
    setDrift();

    let raf = 0;
    const update = () => {
      raf = 0;
      // quanto resta ferma: altezza della sezione meno lo schermo
      const distance = el.offsetHeight - pinned.offsetHeight;
      // scrollY e non getBoundingClientRect: quando la sezione dopo ci scorre
      // sopra, questa si rimpicciolisce (slide-stack) e le voci tornerebbero indietro
      const scrolled = window.scrollY - pageTop(el);
      const progress =
        distance > 0 ? Math.min(1, Math.max(0, scrolled / distance)) : 0;
      // la linea va dalla prima all'ultima voce mentre si scorre
      const [start, end] = ends();
      bar.style.transform = `scaleY(${start + progress * (end - start)})`;
      // e intanto il mostro sale: a fine sezione combacia col pezzo sotto
      if (backdropLayer) {
        backdropLayer.style.transform = `translate3d(0, calc(var(--monster-drift, 0px) * ${-progress}), 0)`;
      }
      setActive(Math.min(count - 1, Math.floor(progress * count)));
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const onMotionChange = () => {
      setDrift();
      schedule();
    };
    still.addEventListener("change", onMotionChange);
    // il font arriva dopo e sposta un po' le linee di base: si rimisura
    let live = true;
    document.fonts?.ready.then(() => live && schedule());
    return () => {
      live = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      still.removeEventListener("change", onMotionChange);
      // tornando al telefono si rimette tutto com'era
      bar.style.transform = `scaleY(${1 / count})`;
      if (backdropLayer) backdropLayer.style.transform = "";
      eco?.style.removeProperty("--monster-drift");
    };
  }, [count, phone]);

  return (
    <section
      ref={section}
      aria-labelledby="esplora-titolo"
      className="relative overflow-x-clip bg-[#020817] text-white md:h-(--explore-h)"
      style={
        {
          "--explore-h": `${100 + count * STEP * 100}svh`,
          "--box-ratio": BOX_RATIO,
        } as CSSProperties
      }
    >
      {/*
        * Da tablet il blocco è fermo e alto uno schermo. pt-16 per la navbar; il
        * margine sotto lo alza un po' per dare aria alla frase sul mostro, e cala
        * sugli schermi bassi, sennò il titolo finisce sotto la navbar.
        */}
      <div
        ref={frame}
        className="relative pt-16 pb-16 md:sticky md:top-0 md:flex md:h-svh md:items-center md:pt-16 md:pb-[clamp(0px,calc(100svh_-_40rem),6rem)]"
      >
        {backdrop && (
          <div aria-hidden="true" className="absolute inset-0 hidden overflow-hidden wide:block">
            {/* più alto dello schermo di quanto sale, così sotto non resta vuoto */}
            <div
              ref={monster}
              className="absolute inset-x-0 top-0 h-[calc(100%+var(--monster-drift,0px))] will-change-transform"
            >
              {backdrop}
            </div>
            {/*
              * Velo blu notte per leggere il testo. In fondo è trasparente perché
              * lì il mostro continua nella sezione e si vedrebbe lo scalino.
              */}
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(2_8_23/0.88)_0%,rgb(2_8_23/0.84)_65%,rgb(2_8_23/0.62)_85%,transparent_100%)]" />
          </div>
        )}
        {/*
          * Telefono: titolo, carte e form uno sotto l'altro.
          * Da tablet: immagine a sinistra, testo e form a destra centrati.
          */}
        <div
          className={`${WRAP} relative grid gap-y-6 max-md:max-w-[30.5rem] md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:grid-rows-[1fr_auto_auto_auto_1fr] md:gap-x-10 md:gap-y-0 lg:grid-cols-[minmax(0,1fr)_30rem] lg:gap-x-16`}
        >
          <h2
            id="esplora-titolo"
            className="max-w-[13em] text-[31px] leading-[0.97] font-extrabold text-balance md:col-start-2 md:row-start-2 md:text-[2rem] md:leading-[0.9] lg:text-[2.25rem] lg:leading-[0.82]"
          >
            Il gioco di ruolo, reinventato per le nuove generazioni.
          </h2>

          {/* telefono: le carte col loro titolo (qui la lista non c'è) */}
          <ul className="grid gap-8 md:hidden">
            {ITEMS.map((item) => (
              <li key={item.title}>
                <div className={BOX}>
                  <CardImage item={item} sizes={PHONE_SIZES} />
                </div>
                <span className="mt-3 block text-lg leading-tight font-extrabold">
                  {item.title}
                </span>
              </li>
            ))}
          </ul>

          {/*
            * Da tablet un box solo con l'immagine della voce accesa. Sugli schermi
            * bassi si stringe per stare tra navbar e margine, con 16px d'aria.
            */}
          <div
            className={`${BOX} hidden md:col-start-1 md:row-span-full md:block md:w-[min(100%,calc((100svh_-_12rem)*var(--box-ratio)))] md:self-center`}
          >
            {ITEMS.map((item, i) => (
              <div
                key={item.title}
                aria-hidden="true"
                className={`absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none ${
                  i === shown ? "opacity-100" : "opacity-0"
                }`}
              >
                <CardImage item={item} sizes={CARD_SIZES} />
              </div>
            ))}
          </div>

          <div className="relative ml-3 hidden md:col-start-2 md:row-start-3 md:mt-6 md:block">
            {/*
              * Guida e linea oro. Lo stile iniziale lo mette React (senza JS resta a
              * un quarto), poi lo aggiorna lo scroll senza passare da React.
              */}
            <span
              ref={track}
              aria-hidden="true"
              className="absolute inset-y-2 left-0 w-1 lg:inset-y-[0.7rem]"
            >
              <span
                ref={fill}
                className="block h-full origin-top rounded-full bg-gold"
                style={{ transform: `scaleY(${1 / count})` }}
              />
            </span>
            <ol className="pl-6">
              {ITEMS.map((item, i) => (
                <li
                  key={item.title}
                  aria-current={i === shown ? "step" : undefined}
                  // accesa: oro, bold (il font è variabile, si anima anche il peso) e più grande
                  className={`py-2 text-lg leading-[1.2] transition-[color,font-weight] duration-300 ease-out motion-reduce:transition-none lg:py-[0.7rem] lg:text-[1.375rem] ${
                    i === shown ? "font-bold text-gold" : "font-medium text-white"
                  }`}
                >
                  <span
                    className={`inline-block origin-left transition-transform duration-300 ease-out motion-reduce:transition-none md:max-w-[83%] lg:max-w-none ${
                      i === shown ? GROW : "scale-100"
                    }`}
                  >
                    {item.title}
                  </span>
                  {/* segno largo zero sulla linea di base: serve a misurare la linea oro */}
                  {(i === 0 || i === count - 1) && (
                    <span
                      ref={i === 0 ? firstBaseline : lastBaseline}
                      aria-hidden="true"
                      className="inline-block size-0"
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>

          {/* stessa larghezza del form in alto */}
          <div className="mx-auto mt-4 w-full max-w-md md:col-start-2 md:row-start-4 md:mx-0 md:mt-10 md:max-w-[22rem] lg:mt-14">
            {form}
          </div>
        </div>
      </div>
    </section>
  );
}
