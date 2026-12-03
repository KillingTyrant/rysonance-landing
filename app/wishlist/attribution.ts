// Attribuzione: da che sito arriva chi si iscrive (referrer) e da che campagna (utm_*).
// Passano da campi hidden perché nell'action il referer è sempre la nostra
// pagina e gli utm dopo il redirect non ci sono più. Sono falsificabili, ma
// servono solo a capire quale post ha funzionato.
import { headers } from "next/headers";
import { first } from "./params";

export const ATTRIBUTION_FIELDS = [
  "referrer",
  "utm_source",
  "utm_medium",
  "utm_campaign",
] as const;

type Field = (typeof ATTRIBUTION_FIELDS)[number];

export type Attribution = Record<Field, string>;

/** per il form vuoto della pagina statica */
export const NO_ATTRIBUTION: Attribution = {
  referrer: "",
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
};

// limiti di lunghezza: oltre è spazzatura
const LIMITS: Record<Field, number> = {
  referrer: 512,
  utm_source: 128,
  utm_medium: 128,
  utm_campaign: 128,
};

// via i caratteri di controllo, che spezzerebbero le righe nei log e nei CSV
function clean(value: string, max: number): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, max);
}

// Solo referrer esterni: passare dalla home alla wishlist non è una sorgente.
function externalReferrer(list: Headers): string {
  const referer = list.get("referer");
  if (!referer) return "";

  try {
    return new URL(referer).host === list.get("host") ? "" : referer;
  } catch {
    // un referer che non è un URL non viene da un browser
    return "";
  }
}

// Letta dalla pagina e rimessa nel form. Dopo un redirect d'errore il referrer
// è già nella query (quello negli header saremmo noi).
export async function readAttribution(
  params: Record<string, string | string[] | undefined>,
): Promise<Attribution> {
  const list = await headers();

  const fromQuery = (field: Field) => clean(first(params[field]), LIMITS[field]);

  return {
    referrer: fromQuery("referrer") || clean(externalReferrer(list), LIMITS.referrer),
    utm_source: fromQuery("utm_source"),
    utm_medium: fromQuery("utm_medium"),
    utm_campaign: fromQuery("utm_campaign"),
  };
}

/** letta dall'action, con gli stessi limiti */
export function attributionFromForm(formData: FormData): Attribution {
  const read = (field: Field) => {
    const value = formData.get(field);
    return typeof value === "string" ? clean(value, LIMITS[field]) : "";
  };

  return {
    referrer: read("referrer"),
    utm_source: read("utm_source"),
    utm_medium: read("utm_medium"),
    utm_campaign: read("utm_campaign"),
  };
}

// Mailchimp non crea tag troppo lunghi, e il prefisso può sforare
const TAG_MAX = 100;

// L'attribuzione diventa tag Mailchimp (es. utm_source:instagram), che si
// creano da soli e servono per i segmenti. Del referrer tengo solo il dominio:
// l'URL intero si porta dietro roba come fbclid e gclid.
export function attributionTags(attribution: Attribution): string[] {
  const tags: string[] = [];

  const host = referrerHost(attribution.referrer);
  if (host) tags.push(`referrer:${host}`);

  for (const field of ["utm_source", "utm_medium", "utm_campaign"] as const) {
    if (attribution[field]) tags.push(`${field}:${attribution[field]}`);
  }

  return tags.map((tag) => tag.slice(0, TAG_MAX));
}

function referrerHost(referrer: string): string {
  if (!referrer) return "";

  try {
    return new URL(referrer).host;
  } catch {
    // arriva da un campo hidden: se non è un URL l'ha scritto qualcuno a mano
    return "";
  }
}

/** solo i campi pieni, da rimettere nella query del redirect */
export function attributionParams(
  attribution: Attribution,
): Record<string, string> {
  return Object.fromEntries(
    ATTRIBUTION_FIELDS.filter((field) => attribution[field]).map((field) => [
      field,
      attribution[field],
    ]),
  );
}
