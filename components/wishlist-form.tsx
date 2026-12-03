import { Fragment, type CSSProperties } from "react";
import { joinWishlist } from "@/app/wishlist/actions";
import { ATTRIBUTION_FIELDS, type Attribution } from "@/app/wishlist/attribution";
import {
  CONSENT_FIELD,
  HONEYPOT_FIELD,
  ORIGIN_FIELD,
  formAnchor,
  type FormOrigin,
} from "@/app/wishlist/form";
import type { Outcome } from "@/app/wishlist/outcome";
import { KeepInView } from "./keep-in-view";
import { SignupConversion } from "./analytics/signup-conversion";
import { PRIVACY_POLICY_URL } from "./layout/iubenda";
import ticket from "./ticket.module.css";
import styles from "./wishlist-form.module.css";

// dark: su fondi scuri (campo traslucido, bottone oro). light: su fondo chiaro.
type Tone = "dark" | "light";

// L'email d'esempio cambia da form a form: un guerriero, un mago, un viandante.
// La pagina /wishlist ha un form solo, prende quella del guerriero.
const EXAMPLE_EMAIL: Record<FormOrigin, string> = {
  hero: "guerrierofortissimo@mail.com",
  esplora: "magosupersaggio@mail.com",
  immagina: "viandanteiperlibero@mail.com",
  wishlist: "guerrierofortissimo@mail.com",
};

const TONES = {
  dark: {
    input:
      "border-white/70 bg-white/15 text-white placeholder:text-white/55 focus:border-white focus:ring-white",
    button: ticket.gold,
    check: styles.checkOnDark,
    consent: "text-white/80",
    link: "hover:text-white",
    error: "text-gold",
    confirm: "border-white/25 bg-white/10 text-white",
    confirmMuted: "text-white/75",
  },
  light: {
    input:
      "border-ink/60 bg-white text-ink [color-scheme:light] placeholder:text-ink/60 focus:border-ink focus:ring-ink",
    button: ticket.ink,
    check: styles.checkOnLight,
    consent: "text-ink/80",
    link: "hover:text-ink",
    error: "text-red-700",
    confirm: "border-ink/15 bg-white text-ink",
    confirmMuted: "text-ink/70",
  },
} as const;

// Il form della wishlist, uguale ovunque. Server component: invio ed esito
// passano dall'action e dal redirect, quindi va anche senza JS.
// justJoined: l'iscrizione è appena avvenuta davvero (vedi flash.ts).
export function WishlistForm({
  origin,
  tone,
  outcome,
  attribution,
  justJoined = false,
  className = "",
}: {
  origin: FormOrigin;
  tone: Tone;
  outcome: Outcome;
  attribution: Attribution;
  justJoined?: boolean;
  className?: string;
}) {
  const t = TONES[tone];
  const anchor = formAnchor(origin);

  if (outcome.joined) {
    return (
      <Confirmation
        id={anchor}
        tone={tone}
        sent={outcome.origin === origin}
        // la conversione la conta solo il form inviato, non tutti e tre
        countConversion={justJoined && outcome.origin === origin}
        className={className}
      />
    );
  }

  // errore ed email da ripopolare valgono solo per il form inviato
  const mine = outcome.origin === origin;
  const error = mine ? outcome.error : "";
  const errorId = `${anchor}-error`;

  return (
    <form
      id={anchor}
      action={joinWishlist}
      className={`w-full scroll-mt-24 ${className}`}
    >
      <input type="hidden" name={ORIGIN_FIELD} value={origin} />

      {/* attribuzione: nell'action il referer sarebbe sempre questa pagina */}
      {ATTRIBUTION_FIELDS.map((field) => (
        <input
          key={field}
          type="hidden"
          name={field}
          value={attribution[field]}
        />
      ))}

      <label htmlFor={`${anchor}-email`} className="sr-only">
        Indirizzo email
      </label>
      <input
        id={`${anchor}-email`}
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder={EXAMPLE_EMAIL[origin]}
        defaultValue={mine ? outcome.email : ""}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`block h-11 w-full rounded-[0.625rem] border px-4 text-center text-sm transition-colors focus:outline-none focus:ring-1 ${t.input}`}
      />

      <button
        type="submit"
        className={`${ticket.ticket} ${t.button} mt-5 flex h-11 w-full items-center justify-center px-8 text-[1.0625rem] font-extrabold lg:mt-6 lg:text-xl`}
      >
        Iscriviti alla wishlist
      </button>

      {error && (
        <p
          id={errorId}
          role="alert"
          className={`mt-3 text-center text-sm font-medium ${t.error}`}
        >
          {error}
        </p>
      )}

      {/* consenso esplicito con la casella (GDPR art. 7) */}
      <div className={`mt-5 flex items-start gap-3 text-xs leading-snug lg:mt-6 ${t.consent}`}>
        <input
          id={`${anchor}-consent`}
          name={CONSENT_FIELD}
          type="checkbox"
          required
          className={`${styles.check} ${t.check} mt-px`}
        />
        <p>
          <label htmlFor={`${anchor}-consent`} className="cursor-pointer">
            Iscrivendoti alla wishlist accetti di ricevere aggiornamenti sul
            mondo di gioco e i suoi sviluppi.
          </label>{" "}
          {/*
            * Link alla policy di iubenda, che la apre in sovrimpressione.
            * È HTML grezzo perché iubenda ci aggiunge uno script accanto: con
            * un <a> normale React troverebbe un nodo in più e rifarebbe tutto
            * il form (succede perché il form arriva in streaming).
            */}
          <span
            suppressHydrationWarning
            dangerouslySetInnerHTML={{
              __html: `<a href="${PRIVACY_POLICY_URL}" target="_blank" rel="noopener noreferrer" title="Privacy Policy" class="iubenda-nostyle iubenda-noiframe iubenda-embed underline underline-offset-2 ${t.link}">Informativa privacy</a>`,
            }}
          />
        </p>
      </div>

      {/*
        * Campo esca per i bot: text e non hidden, sennò non lo compilano.
        * Niente etichetta: Google leggeva anche il testo nascosto e Ads ne
        * aveva fatto il titolo di un annuncio.
        */}
      <div aria-hidden="true" className="sr-only">
        <input
          id={`${anchor}-${HONEYPOT_FIELD}`}
          name={HONEYPOT_FIELD}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>
    </form>
  );
}

const THANKS = "Grazie per aver effettuato l’iscrizione";

// Il form si trasforma nel ringraziamento: il riquadro si apre dal centro,
// arriva il sigillo oro con due onde (l'eco), poi il testo parola per parola.
// Alto quanto il form, così la pagina sotto non salta. Animazioni in
// wishlist-form.module.css, ferme col movimento ridotto.
function Confirmation({
  id,
  tone,
  sent,
  countConversion,
  className,
}: {
  id: string;
  tone: Tone;
  sent: boolean;
  countConversion: boolean;
  className: string;
}) {
  const t = TONES[tone];

  return (
    <div
      id={id}
      role="status"
      className={`${styles.thanks} flex min-h-[10rem] w-full scroll-mt-24 flex-col items-center justify-center overflow-hidden rounded-[1.25rem] border px-6 py-7 text-center lg:min-h-[10.5rem] ${t.confirm} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`${styles.seal} relative grid size-12 shrink-0 place-items-center rounded-full bg-gold text-burgundy`}
      >
        <span className={styles.ring} />
        <span className={`${styles.ring} ${styles.ringLate}`} />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="relative size-6"
        >
          <path className={styles.check} pathLength={1} d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      <p className="mt-4 text-lg leading-tight font-extrabold text-balance lg:text-xl">
        {THANKS.split(" ").map((word, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            <span className={styles.word} style={{ "--w": i } as CSSProperties}>
              {word}
            </span>
          </Fragment>
        ))}
      </p>
      <p className={`${styles.after} mt-2 text-sm leading-snug text-balance ${t.confirmMuted}`}>
        Prepara l’equipaggiamento. Presto inizierà una nuova avventura.
      </p>
      {sent && <KeepInView />}
      {countConversion && <SignupConversion />}
    </div>
  );
}
