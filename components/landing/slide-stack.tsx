"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { PHONE } from "./breakpoints";
import { pageTop } from "./page-top";

// fin dove si rimpicciolisce la sezione coperta
const SCALE = 0.7;
// opacità a fine rimpicciolimento
const DIM = 0.5;
// la parte di avanzamento che rimpicciolisce; nel resto l'opacità va a 0
const SHRINK = 0.9;
// raggio degli angoli a fine rimpicciolimento
const RADIUS = 24; // px
// Pausa con la sezione ferma prima che spunti la successiva: senza, la sezione
// sotto parte appena tocchi lo scroll e sembra un bug. Solo per le sezioni alte
// almeno uno schermo.
const HOLD = 200; // px

// il power1.out di GSAP
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

// Le sezioni come le slide della demo GSAP "Slides Pinning – Overscroll
// Solution": quando una finisce resta ferma e, mentre la successiva le scorre
// sopra, si rimpicciolisce, si arrotonda e sbiadisce. L'ultima scorre normale.
//
// Senza GSAP: ogni sezione è sticky con top = schermo − altezza (0 per quelle
// basse), così le alte scorrono fino in fondo prima di fermarsi. La pausa
// (HOLD) è un margine sopra la successiva, che non si vede mai perché in quel
// tratto la sezione ferma copre lo schermo. Le misure si prendono solo quando
// cambiano; a ogni frame si legge scrollY e si scrivono transform, opacity e
// clip-path (che taglia il pezzo già passato, sennò rimpicciolendo si vedrebbe).
//
// Lavora sui figli diretti di <main>. Senza JS, con movimento ridotto e sul
// telefono la pagina scorre normale.
export function SlideStack({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const main = root.current;
    if (!main) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const phone = window.matchMedia(PHONE);
    let stop: (() => void) | null = null;
    const sync = () => {
      stop?.();
      stop = motion.matches || phone.matches ? null : stack(main);
    };
    sync();
    motion.addEventListener("change", sync);
    phone.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      phone.removeEventListener("change", sync);
      stop?.();
    };
  }, []);

  return (
    <main ref={root} className={className}>
      {children}
    </main>
  );
}

// mette in pila le sezioni e restituisce la funzione per liberarle
function stack(main: HTMLElement) {
  const slides = Array.from(main.children) as HTMLElement[];
  const panels = slides.slice(0, -1);
  const last = slides.at(-1);
  if (!last || panels.length === 0) return () => {};

  // l'altezza di 100svh in px, come il blocco di «Esplora»: su mobile non
  // cambia quando compare o sparisce la barra del browser
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText =
    "position:absolute;top:0;left:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
  document.body.append(probe);

  let raf = 0;
  let measuring = 0;
  let screen = 0;
  let heights: number[] = [];
  // quanto di ogni sezione si vede quando è ferma
  let visible: number[] = [];
  let tops: number[] = [];
  let maxScroll = 0;
  // l'ultimo avanzamento scritto, per non riscrivere lo stile a ogni frame
  const painted = panels.map(() => -1);

  for (const panel of panels) panel.style.position = "sticky";
  // l'ultima deve passare sopra la penultima, che è posizionata
  const lastWasStatic = getComputedStyle(last).position === "static";
  if (lastWasStatic) last.style.position = "relative";

  const measure = () => {
    screen = probe.offsetHeight;
    // posizioni nel flusso: sticky e transform non le toccano
    heights = slides.map((s) => s.offsetHeight);
    visible = heights.map((h) => Math.min(h, screen));
    const gaps = slides.map((_, i) =>
      i < panels.length && heights[i] >= screen ? HOLD : 0,
    );
    let y = pageTop(main);
    tops = heights.map((h, i) => {
      const top = y;
      y += h + gaps[i];
      return top;
    });
    panels.forEach((panel, i) => {
      const h = heights[i];
      panel.style.top = `${Math.min(0, screen - h)}px`;
      // il margine va sulla successiva: su una sezione sticky conta come suo
      // e a fine pagina la spingerebbe su
      slides[i + 1].style.marginTop = gaps[i] ? `${gaps[i]}px` : "";
      // centro della parte visibile
      panel.style.transformOrigin = `50% ${h - visible[i] / 2}px`;
    });
    // dopo i margini, che allungano la pagina
    maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    painted.fill(-1);
    render();
  };

  const render = () => {
    raf = 0;
    const y = window.scrollY;
    panels.forEach((panel, i) => {
      // dal momento in cui la sezione dopo tocca il fondo della parte visibile
      // a quando arriva in cima; se la pagina finisce prima, si chiude lì
      const start = tops[i + 1] - visible[i];
      const end = Math.min(tops[i + 1], maxScroll);
      let progress = end > start ? clamp((y - start) / (end - start)) : 0;
      // a fondo pagina scrollY può restare a una frazione di pixel dalla fine
      if (progress > 0.998) progress = 1;
      if (progress === painted[i]) return;
      painted[i] = progress;
      paint(panel, progress, heights[i] - visible[i]);
    });
  };

  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(render);
  };
  const remeasure = () => {
    if (!measuring) {
      measuring = requestAnimationFrame(() => {
        measuring = 0;
        measure();
      });
    }
  };

  // le altezze cambiano coi font, le immagini e l'esito del form
  const resize = new ResizeObserver(remeasure);
  for (const slide of slides) resize.observe(slide);
  resize.observe(document.body);

  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", remeasure);

  return () => {
    cancelAnimationFrame(raf);
    cancelAnimationFrame(measuring);
    resize.disconnect();
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", remeasure);
    probe.remove();
    for (const panel of panels) {
      panel.style.position = "";
      panel.style.top = "";
      panel.style.transformOrigin = "";
      paint(panel, 0, 0);
    }
    for (const slide of slides) slide.style.marginTop = "";
    if (lastWasStatic) last.style.position = "";
  };
}

// Fino a SHRINK si rimpicciolisce e scende a metà opacità, poi sparisce.
// hidden = quanto della sezione sta sopra lo schermo e va tagliato.
function paint(panel: HTMLElement, progress: number, hidden: number) {
  const s = panel.style;
  if (progress === 0) {
    s.transform = s.opacity = s.clipPath = s.visibility = s.willChange = "";
    return;
  }
  const t = easeOut(Math.min(1, progress / SHRINK));
  s.transform = `scale(${1 - (1 - SCALE) * t})`;
  s.opacity = String(
    progress < SHRINK
      ? 1 - (1 - DIM) * t
      : DIM * (1 - easeOut((progress - SHRINK) / (1 - SHRINK))),
  );
  s.clipPath = `inset(${hidden}px 0 0 round ${RADIUS * t}px)`;
  // coperta del tutto: fuori anche dal tab e dai lettori di schermo
  s.visibility = progress >= 1 ? "hidden" : "";
  s.willChange = progress >= 1 ? "" : "transform, opacity";
}
