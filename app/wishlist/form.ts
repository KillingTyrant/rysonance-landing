// Campo esca anti-bot, stesso nome nel form e nell'action.
// L'underscore evita che l'autofill del browser lo riempia (e scarti una persona vera).
export const HONEYPOT_FIELD = "_gotcha";

// required nel form, ma l'action lo ricontrolla: un POST fatto a mano lo salta
export const CONSENT_FIELD = "consent";

// Quale dei form è stato inviato, così l'esito torna in quello giusto.
export const ORIGIN_FIELD = "_origin";

// Lista chiusa: il valore arriva dal client e finisce in un redirect (open redirect).
export const LANDING_FORMS = ["hero", "esplora", "immagina"] as const;

export type FormOrigin = "wishlist" | (typeof LANDING_FORMS)[number];

export function readOrigin(value: unknown): FormOrigin {
  return (LANDING_FORMS as readonly unknown[]).includes(value)
    ? (value as FormOrigin)
    : "wishlist";
}

// id del form e ancora del redirect
export function formAnchor(origin: FormOrigin): string {
  return `iscriviti-${origin}`;
}

export function originPath(origin: FormOrigin): string {
  return origin === "wishlist" ? "/wishlist" : "/";
}
