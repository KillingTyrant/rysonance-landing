"use client";

import Link from "next/link";
import { useSyncExternalStore, type CSSProperties, type MouseEvent } from "react";
import { WRAP } from "@/components/landing/wrap";
import { LETTERS_GAP, Logo } from "@/components/logo";
import { pillOverhang, TicketPill } from "@/components/ticket-pill";
import { formAnchor } from "@/app/wishlist/form";
import { SocialIcons } from "./social-icons";

// dopo quanti px di scroll il logo si riduce al simbolo
const COLLAPSE_AT = 120;

// "Iscriviti" porta al form in fondo
const BOTTOM_FORM = formAnchor("immagina");

const subscribe = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
};
// booleano: React ridisegna solo quando si passa la soglia
const useCollapsed = () =>
  useSyncExternalStore(
    subscribe,
    () => window.scrollY > COLLAPSE_AT,
    () => false,
  );

// scroll morbido fino al form (salto secco col movimento ridotto)
function scrollToForm(event: MouseEvent<HTMLAnchorElement>) {
  const target = document.getElementById(BOTTOM_FORM);
  if (!target) return;
  event.preventDefault();
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  target.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "center" });
}

// Navbar fissa. Scrollando le lettere del logo scivolano dietro il simbolo
// (come su typeform.com), sale il bottone Iscriviti e poi le icone social.
// In cima è trasparente, poi prende un fondo scuro perché sotto passano
// anche sezioni chiare.
export function Navbar() {
  const collapsed = useCollapsed();

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-16 border-b transition-[background-color,border-color,backdrop-filter] duration-300 motion-reduce:transition-none ${
        collapsed
          ? "border-white/10 bg-ink/85 backdrop-blur-md"
          : "border-transparent bg-transparent"
      }`}
    >
      <div className={`${WRAP} relative flex h-full items-center justify-between`}>
        <Link
          href="/"
          aria-label="Rysonance, torna all'inizio"
          className="flex items-center text-white [--logo-h:1.75rem] lg:[--logo-h:2.25rem]"
          style={{ "--logo-gap": LETTERS_GAP } as CSSProperties}
        >
          <Logo part="mark" className="h-(--logo-h) w-auto shrink-0" />
          <span className="ml-[calc(var(--logo-h)*var(--logo-gap))] overflow-hidden">
            <Logo
              part="letters"
              className={`block h-(--logo-h) w-auto transition-transform duration-300 ease-in-out motion-reduce:transition-none ${
                collapsed ? "-translate-x-full" : "translate-x-0 delay-200"
              }`}
            />
          </span>
        </Link>

        {/* icone social; su mobile stanno tra il simbolo e il bottone, al centro non ci stanno */}
        <SocialIcons shown={collapsed} />

        {/*
          * Il bottone sale dal fondo della barra (overflow-hidden). Il margine
          * negativo compensa i pallini, così il bordo cade sul margine della
          * colonna. inert quando è nascosto.
          */}
        <div
          inert={!collapsed}
          className="flex h-full items-center overflow-hidden"
          style={{ marginRight: -pillOverhang("s") }}
        >
          <TicketPill
            size="s"
            href={`#${BOTTOM_FORM}`}
            onClick={scrollToForm}
            className={`transition-[translate,opacity] motion-reduce:transition-none ${
              collapsed
                ? "translate-y-0 opacity-100 delay-300 duration-190 ease-in"
                : "translate-y-12 opacity-0 duration-200 ease-out"
            }`}
          >
            Iscriviti
          </TicketPill>
        </div>
      </div>
    </header>
  );
}
