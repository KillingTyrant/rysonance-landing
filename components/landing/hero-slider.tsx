"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import elfi from "@/assets/landing/elfi.jpg";
import gataAri from "@/assets/landing/gata-ari.jpg";
import nani from "@/assets/landing/nani.jpg";
import orchi from "@/assets/landing/orchi.jpg";
import uluAri from "@/assets/landing/ulu-ari.jpg";
import umani from "@/assets/landing/umani.jpg";
import styles from "./hero-slider.module.css";

// Un popolo per tavola. Le sei hanno la stessa composizione (teschio al centro,
// emblema in alto), per questo si cambiano in dissolvenza e non scorrendo: il
// teschio sta fermo e cambia popolo.
const SLIDES: { name: string; image: StaticImageData; alt: string }[] = [
  {
    name: "Ulu Ari",
    image: uluAri,
    alt: "Un teschio con le corna che rappresenta una delle razze giocabili del gioco: gli Ulu Ari.",
  },
  {
    name: "Elfi",
    image: elfi,
    alt: "Un teschio con le corna che rappresenta una delle razze giocabili del gioco: gli Elfi.",
  },
  {
    name: "Gata Ari",
    image: gataAri,
    alt: "Un teschio con le corna che rappresenta una delle razze giocabili del gioco: i Gata Ari.",
  },
  {
    name: "Nani",
    image: nani,
    alt: "Un teschio con le corna che rappresenta una delle razze giocabili del gioco: i Nani.",
  },
  {
    name: "Orchi",
    image: orchi,
    alt: "Un teschio con le corna che rappresenta una delle razze giocabili del gioco: gli Orchi.",
  },
  {
    name: "Umani",
    image: umani,
    alt: "Un teschio con le corna che rappresenta una delle razze giocabili del gioco: gli Umani.",
  },
];

const SWIPE_THRESHOLD = 40; // px

// da qui in su ci sono i controlli e lo swipe (come lg:)
const DESKTOP = "(width >= 64rem)";

// true solo dopo l'idratazione, senza setState in un effetto
const noop = () => () => {};
const useHydrated = () =>
  useSyncExternalStore(noop, () => true, () => false);

// Lo slider dei popoli nell'hero: dissolvenza, una leggera zoomata e cambio
// ogni 6s. Su desktop ha controlli e swipe. Su telefono e tablet fa da sfondo:
// i controlli ci sono ma con visibility: hidden, perché è la loro barra a dare
// il tempo e con display: none lo slider si fermerebbe.
//
// Dal server arriva solo la prima tavola, precaricata (è l'LCP). Le altre si
// montano una alla volta dopo l'idratazione; senza JS resta la prima.
//
// Accessibilità: pattern carousel di WAI-ARIA, annunci solo a slider fermo per
// non disturbare chi usa un lettore di schermo. Il tasto pausa serve per la
// WCAG 2.2.2 (movimento oltre i 5s); su mobile, senza controlli, lo ferma solo
// il movimento ridotto.
export function HeroSlider() {
  const hydrated = useHydrated();
  const [index, setIndex] = useState(0);
  // la tavola che resta sotto mentre la nuova entra
  const [previous, setPrevious] = useState<number | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [onScreen, setOnScreen] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const swipeStart = useRef<number | null>(null);

  const count = SLIDES.length;
  const playing = !userPaused;

  const go = (next: number) => {
    const target = (next + count) % count;
    if (target === index) return;
    setPrevious(index);
    setIndex(target);
  };

  // fuori schermo la barra si ferma, sennò si tornerebbe su a metà giro
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) =>
      setOnScreen(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carosello"
      aria-label="I popoli di Rysonance"
      className={`${styles.slider} ${userPaused || !onScreen ? styles.paused : ""} absolute inset-0 flex flex-col`}
    >
      {/* touch-pan-y: lo scroll verticale resta al browser, l'orizzontale è swipe */}
      <div
        aria-live={playing ? "off" : "polite"}
        className="relative min-h-0 flex-1 overflow-hidden lg:touch-pan-y"
        onPointerDown={(e) => {
          swipeStart.current = window.matchMedia(DESKTOP).matches ? e.clientX : null;
        }}
        onPointerUp={(e) => {
          if (swipeStart.current === null) return;
          const dx = e.clientX - swipeStart.current;
          swipeStart.current = null;
          if (Math.abs(dx) > SWIPE_THRESHOLD) go(index + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
      >
        {SLIDES.map((slide, i) => {
          const active = i === index;
          const under = i === previous;
          // Montiamo solo l'attiva, quella sotto e la prossima, che si scarica
          // mentre si guarda l'attiva. Tutte insieme erano quasi 1 MB su mobile.
          const upcoming = hydrated && i === (index + 1) % count;
          if (!active && !under && !upcoming) return null;
          return (
            <div
              key={slide.name}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} di ${count}: ${slide.name}`}
              aria-hidden={!active}
              // la nuova entra sopra mentre la vecchia resta piena sotto: così
              // non c'è un momento in cui si vede il fondo tra le due
              className={`absolute inset-0 ${
                active
                  ? "z-20 opacity-100 transition-opacity duration-1000 ease-out motion-reduce:transition-none"
                  : under
                    ? "z-10 opacity-100"
                    : "z-0 opacity-0"
              }`}
            >
              <Image
                src={slide.image}
                alt={slide.alt}
                fill
                preload={i === 0}
                draggable={false}
                // iubenda mette data-cmp-info sulle img prima dell'idratazione
                suppressHydrationWarning
                sizes="(min-width: 1024px) 42vw, 130vw"
                // zoomata lenta all'indietro; nascosta, torna a 1.06 di colpo
                // per il giro dopo
                className={`object-cover transition-transform ease-out select-none motion-reduce:scale-100 motion-reduce:transition-none ${
                  active || under
                    ? "scale-100 duration-[7000ms]"
                    : "scale-[1.06] duration-0"
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* velo scuro in basso, per leggere i controlli sulla tavola */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-30 hidden h-48 bg-gradient-to-t from-black/60 to-transparent lg:block"
      />

      {/* controlli: visibili solo da desktop */}
      <div className="invisible absolute inset-x-0 bottom-10 z-40 flex flex-col items-center gap-2 lg:visible">
        <p
          aria-hidden="true"
          className="font-display text-[1.75rem] leading-none font-light tracking-[-0.02em] text-white uppercase"
        >
          {SLIDES[index].name}
        </p>
        <div className="flex items-center gap-1.5">
          {SLIDES.map((slide, i) => (
            <button
              key={slide.name}
              type="button"
              onClick={() => go(i)}
              aria-label={`Mostra ${slide.name}`}
              aria-current={i === index ? "true" : undefined}
              className="group/dot flex h-6 w-8 items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/30 transition-colors group-hover/dot:bg-white/50">
                {i === index && (
                  <span
                    // la key fa ripartire l'animazione a ogni cambio
                    key={index}
                    className={`${styles.fill} absolute inset-0 rounded-full bg-white`}
                    onAnimationEnd={() => go(index + 1)}
                  />
                )}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setUserPaused((paused) => !paused)}
            aria-label={
              userPaused ? "Riprendi lo slider" : "Metti in pausa lo slider"
            }
            className="ml-1 grid size-6 place-items-center rounded-sm text-white/80 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true" className="size-3">
              {userPaused ? (
                <path d="M3 1.5v9l7.5-4.5z" />
              ) : (
                <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />
              )}
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
