"use client";

import { Fragment, useEffect, useRef, type CSSProperties, type RefObject } from "react";
import styles from "./awakening-title.module.css";

const WORDS = ["Il", "mondo", "ha", "bisogno", "del", "tuo", "risveglio"];

// Dove va a capo (indice della parola che apre la riga). Da tablet due righe,
// IL MONDO HA BISOGNO / DEL TUO RISVEGLIO; sul telefono tre righe più o meno
// uguali, così la frase viene più grande. Le misure stanno nel CSS.
const BREAKS = { wide: [4], phone: [3, 5] };

// l'onda sotto il mouse, in em
const WAVE = {
  // quanto sale la lettera proprio sotto il puntatore
  height: 0.16,
  // larghezza dell'onda: oltre ~2,5 volte questo le lettere stanno ferme
  reach: 1.4,
  // mezza distanza tra due creste: lontano dal mouse il coseno porta le
  // lettere un filo sotto la riga prima di fermarsi
  length: 3,
  // quanto in fretta le lettere raggiungono la posizione, a ogni frame
  ease: 0.16,
};

// Le lettere fanno l'onda sotto il mouse e tornano a posto quando esce. Solo
// con un mouse vero e senza movimento ridotto. Il requestAnimationFrame gira
// solo finché qualcosa si muove.
function useWave(ref: RefObject<HTMLParagraphElement | null>) {
  useEffect(() => {
    const title = ref.current;
    if (!title) return;
    const canWave = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!canWave.matches) return;

    const letters = [...title.querySelectorAll<HTMLElement>("[data-letter]")];
    const offset = new Float32Array(letters.length);
    let centers: { x: number; y: number }[] = [];
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;

    const tick = () => {
      const em = parseFloat(getComputedStyle(title).fontSize);
      const box = title.getBoundingClientRect();
      let moving = false;
      letters.forEach((letter, i) => {
        let target = 0;
        if (pointer) {
          const dx = (box.left + centers[i].x - pointer.x) / em;
          const dy = (box.top + centers[i].y - pointer.y) / em;
          const near = Math.exp(-(dx * dx + dy * dy * 2) / (WAVE.reach * WAVE.reach));
          target = -WAVE.height * near * Math.cos((dx / WAVE.length) * Math.PI);
        }
        offset[i] += (target - offset[i]) * WAVE.ease;
        if (Math.abs(target - offset[i]) > 0.001) moving = true;
        else offset[i] = target;
        letter.style.translate = offset[i] ? `0 ${offset[i].toFixed(4)}em` : "";
      });
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // dove sta ogni lettera, togliendo lo spostamento dell'onda
    const measure = () => {
      const box = title.getBoundingClientRect();
      const em = parseFloat(getComputedStyle(title).fontSize);
      centers = letters.map((letter, i) => {
        const r = letter.getBoundingClientRect();
        return {
          x: r.left + r.width / 2 - box.left,
          y: r.top + r.height / 2 - box.top - offset[i] * em,
        };
      });
    };

    const enter = (event: PointerEvent) => {
      measure();
      pointer = { x: event.clientX, y: event.clientY };
      run();
    };
    const move = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      run();
    };
    const leave = () => {
      pointer = null;
      run();
    };

    title.addEventListener("pointerenter", enter);
    title.addEventListener("pointermove", move);
    title.addEventListener("pointerleave", leave);
    return () => {
      title.removeEventListener("pointerenter", enter);
      title.removeEventListener("pointermove", move);
      title.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, [ref]);
}

// La frase sul Void Monster, tra «Esplora» e gli Eco. Le parole compaiono una
// dopo l'altra mentre si scorre e col mouse le lettere fanno l'onda. I lettori
// di schermo leggono lo span nascosto con la frase intera.
//
// Maiuscole scritte a mano e non text-transform: con le lettere spostate
// dall'onda, Chrome ogni tanto le disegnava minuscole.
//
// Va dentro un @container largo quanto la pagina: la misura segue quello.
export function AwakeningTitle({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useWave(ref);

  return (
    <p
      ref={ref}
      className={`${styles.title} font-display leading-[0.86] font-light tracking-[-0.03em] text-white ${className}`}
    >
      <span className="sr-only">{WORDS.join(" ")}</span>
      <span aria-hidden="true">
        {WORDS.map((word, i) => (
          <Fragment key={i}>
            {/* lo spazio c'è sempre, dove va a capo lo toglie il browser */}
            {i > 0 && " "}
            {BREAKS.wide.includes(i) && <br className={styles.wide} />}
            {BREAKS.phone.includes(i) && <br className={styles.phone} />}
            <span
              className={styles.word}
              // le prime parole compaiono prima
              style={{ "--i": i } as CSSProperties}
            >
              {[...word.toLocaleUpperCase("it")].map((letter, k) => (
                <span key={k} data-letter="" className={styles.letter}>
                  {letter}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </p>
  );
}
