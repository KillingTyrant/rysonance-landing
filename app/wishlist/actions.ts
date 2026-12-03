"use server";

import { redirect } from "next/navigation";
import {
  attributionFromForm,
  attributionParams,
  attributionTags,
  type Attribution,
} from "./attribution";
import { readConsentIp } from "./consent";
import { isValidEmail, normalizeEmail } from "./email";
import { markJoined, rememberEmail } from "./flash";
import {
  CONSENT_FIELD,
  HONEYPOT_FIELD,
  ORIGIN_FIELD,
  formAnchor,
  originPath,
  readOrigin,
  type FormOrigin,
} from "./form";
import { subscribe, type MailchimpOutcome } from "./mailchimp";

// Post-redirect-get: l'action redirige alla pagina del form con l'esito nella
// query e l'ancora del form. Così funziona anche senza JS e un reload non
// reinvia niente.
export async function joinWishlist(formData: FormData) {
  const email = normalizeEmail(formData.get("email"));
  const attribution = attributionFromForm(formData);
  const origin = readOrigin(formData.get(ORIGIN_FIELD));

  // Campo esca compilato = bot. Fingo la conferma: con un errore riproverebbe.
  if (formData.get(HONEYPOT_FIELD)) {
    console.warn(`[wishlist] honeypot compilato, iscrizione scartata`);
    done(origin);
  }

  if (!email) {
    await back(origin, "empty", "", attribution);
  }

  if (!isValidEmail(email)) {
    await back(origin, "invalid", email, attribution);
  }

  // una casella non spuntata non arriva proprio nel FormData
  if (formData.get(CONSENT_FIELD) !== "on") {
    await back(origin, "consent", email, attribution);
  }

  // Se Mailchimp non la prende mostro l'errore, mai una conferma falsa.
  // redirect sta fuori dal try perché lancia un'eccezione.
  let outcome: MailchimpOutcome | null = null;
  try {
    outcome = await subscribe(email, {
      ip: await readConsentIp(),
      tags: attributionTags(attribution),
    });
  } catch (error) {
    // nei log tutto, nell'URL solo il codice
    console.error(`[wishlist] iscrizione fallita per ${email}`, error);
  }

  if (!outcome) {
    await back(origin, "save", email, attribution);
  }

  // indirizzo che passa la regex ma Mailchimp considera finto
  if (outcome === "rejected") {
    await back(origin, "invalid", email, attribution);
  }

  // solo qui l'iscrizione è vera: il segno fa partire la conversione
  await markJoined();
  done(origin);
}

// Pagina del form + esito in query + ancora, così si riparte da lì. L'hero no:
// è già in cima, e scorrendo fino al form la sezione dopo gli finirebbe sopra.
function destination(origin: FormOrigin, query: URLSearchParams): string {
  const anchor = origin === "hero" ? "" : `#${formAnchor(origin)}`;
  return `${originPath(origin)}?${query}${anchor}`;
}

// Conferma: tutti i form della pagina la mostrano. Nell'URL niente email,
// solo joined=1 e quale form è stato inviato.
function done(origin: FormOrigin): never {
  redirect(destination(origin, new URLSearchParams({ joined: "1", form: origin })));
}

// Torna al form con l'errore, portandosi dietro gli utm: sennò il secondo
// tentativo risulterebbe arrivato dal nulla. L'email per ripopolare il campo
// passa da un cookie, non dall'URL.
async function back(
  origin: FormOrigin,
  error: string,
  email: string,
  attribution: Attribution,
): Promise<never> {
  if (email) await rememberEmail(email);
  const query = new URLSearchParams({
    error,
    // l'ancora non arriva al server, il nome del form sì
    form: origin,
    ...attributionParams(attribution),
  });

  redirect(destination(origin, query));
}
