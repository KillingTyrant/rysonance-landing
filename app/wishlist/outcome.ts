// Esito dell'invio, letto dalla query dopo il redirect dell'action.
import { readOrigin, type FormOrigin } from "./form";
import { first } from "./params";

// nell'URL passa un codice, così nessuno può farsi stampare un testo a piacere
const ERRORS: Record<string, string> = {
  empty: "Inserisci il tuo indirizzo email.",
  invalid: "Questo indirizzo email non sembra valido.",
  consent: "Per iscriverti spunta la casella qui sotto.",
  // Mailchimp non l'ha presa: riprovare è proprio quello che serve
  save: "Qualcosa è andato storto da parte nostra. Riprova tra poco.",
};

export type Outcome = {
  // true: tutti i form mostrano la conferma
  joined: boolean;
  // solo per il form `origin`
  error: string;
  origin: FormOrigin;
  // per ripopolare il campo: arriva dal cookie, non dall'URL (vedi flash.ts)
  email: string;
};

export function readOutcome(
  params: Record<string, string | string[] | undefined>,
): Outcome {
  return {
    joined: first(params.joined) === "1",
    error: ERRORS[first(params.error)] ?? "",
    origin: readOrigin(first(params.form)),
    email: "",
  };
}
