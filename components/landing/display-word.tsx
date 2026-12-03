// Parole a tutta larghezza in fondo alle sezioni (COMBATTI, IMMAGINA).
// font-size = 100cqw / fit, dove fit è la larghezza dell'inchiostro in em.
// bearing sposta il testo così l'inchiostro tocca i bordi (non la scatola).
// leading 0.76 fa poggiare la parola sul fondo della sezione.
// I numeri vengono da measureText() con Sprat Thin a tracking -0.06em: se
// cambiano font, tracking o parola vanno rifatti.
const WORDS = {
  COMBATTI: { fit: 4.061, bearing: "-0.078em" },
  IMMAGINA: { fit: 4.135, bearing: "-0.044em" },
} as const;

export function DisplayWord({
  word,
  className = "",
}: {
  word: keyof typeof WORDS;
  className?: string;
}) {
  const { fit, bearing } = WORDS[word];

  return (
    // decorativa, non è un titolo
    <div
      aria-hidden="true"
      className={`@container w-full overflow-hidden select-none ${className}`}
    >
      <p
        className="font-display leading-[0.76] font-thin tracking-[-0.06em] whitespace-nowrap"
        style={{ fontSize: `calc(100cqw / ${fit})`, marginLeft: bearing }}
      >
        {word}
      </p>
    </div>
  );
}
