"use client";

import { useEffect, useRef } from "react";

// Nel ringraziamento del form inviato: se esce un po' dallo schermo (succede
// all'hero sui telefoni) la pagina scorre quel tanto che basta. Se si vede già
// tutto non si muove niente, così la sezione dopo non ci scorre sopra.
export function KeepInView() {
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const box = mark.current?.closest("[role=status]");
    if (!box) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, []);

  return <span ref={mark} hidden />;
}
