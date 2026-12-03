"use client";

import type { MouseEvent, ReactNode } from "react";
import { pageTop } from "./page-top";
import styles from "./round-link.module.css";

// navbar (64px) + un po' d'aria
const TOP_GAP = 96;

// Bottoncino tondo che scorre morbido fino a un punto della pagina.
// È un link vero, quindi senza JS salta lì lo stesso. Uso pageTop perché le
// sezioni impilate sono scalate e getBoundingClientRect sbaglierebbe.
// Alla fine sposto il focus sul target (che deve avere tabIndex -1).
export function RoundLink({ to, children }: { to: string; children: ReactNode }) {
  const go = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(to);
    if (!target) return;
    event.preventDefault();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, pageTop(target) - TOP_GAP),
      behavior: still ? "auto" : "smooth",
    });
    target.focus({ preventScroll: true });
  };

  return (
    <a href={`#${to}`} onClick={go} className={styles.pill}>
      {children}
    </a>
  );
}
