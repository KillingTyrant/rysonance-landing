// Client Mailchimp (Marketing API v3) con fetch, senza SDK: per tre chiamate
// non vale una dipendenza in più.
// La wishlist sta solo su Mailchimp: lista, consenso, tag e mail (benvenuto e
// disiscrizione li gestisce lui). Qui non salviamo niente.
import { createHash } from "node:crypto";

// subscribed: in lista. confirming: era disiscritto, gli arriva la mail di conferma.
// already: c'era già. rejected: Mailchimp dice che l'indirizzo non è valido.
export type MailchimpOutcome =
  | "subscribed"
  | "confirming"
  | "already"
  | "rejected";

// Errori riconosciuti dal title (detail è testo libero).
// COMPLIANCE_STATE: contatto disiscritto, via API non si può rimettere subscribed.
// INVALID_RESOURCE: dati scartati, tipo indirizzi finti come test@test.com.
const COMPLIANCE_STATE = "Member In Compliance State";
const INVALID_RESOURCE = "Invalid Resource";

class MailchimpError extends Error {
  constructor(
    readonly status: number,
    readonly title: string,
    readonly detail: string,
  ) {
    super(`Mailchimp ${status} ${title}: ${detail}`);
  }
}

function config() {
  const apiKey = process.env.MAILCHIMP_API_KEY;
  const audienceId = process.env.MAILCHIMP_AUDIENCE_ID;

  // meglio un errore chiaro che un 401 misterioso
  if (!apiKey || !audienceId) {
    throw new Error(
      "mailchimp: MAILCHIMP_API_KEY o MAILCHIMP_AUDIENCE_ID non configurati",
    );
  }

  // la chiave finisce col datacenter (es. -us21), che è anche l'host delle API
  const datacenter = /-([a-z]+\d+)$/.exec(apiKey)?.[1];
  if (!datacenter) {
    throw new Error(
      "mailchimp: MAILCHIMP_API_KEY senza datacenter in coda (atteso `…-us21`)",
    );
  }

  return {
    apiKey,
    audienceId,
    base: `https://${datacenter}.api.mailchimp.com/3.0`,
  };
}

// Mailchimp identifica il contatto con l'md5 dell'email in minuscolo
function memberPath(audienceId: string, email: string): string {
  const hash = createHash("md5").update(email.toLowerCase()).digest("hex");
  return `/lists/${audienceId}/members/${hash}`;
}

// Sulla GET un 404 vuol dire "non c'è" e torna null. Su PUT/POST invece è
// l'audience sbagliata e deve fallire.
async function call(
  method: "GET" | "PUT" | "POST",
  path: string,
  body?: Record<string, unknown>,
): Promise<Record<string, unknown> | null> {
  const { apiKey, base } = config();

  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      // basic auth: lo username Mailchimp lo ignora
      Authorization: `Basic ${Buffer.from(`rysonance-landing:${apiKey}`).toString("base64")}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    // senza timeout il form resta a girare finché Mailchimp non risponde
    signal: AbortSignal.timeout(10_000),
  });

  if (res.status === 404 && method === "GET") return null;

  if (!res.ok) {
    // problem+json: nei log metto il motivo, non solo lo status
    const problem = (await res.json().catch(() => ({}))) as {
      title?: unknown;
      detail?: unknown;
    };

    throw new MailchimpError(
      res.status,
      String(problem.title ?? ""),
      String(problem.detail ?? "").slice(0, 300),
    );
  }

  // i tag rispondono 204 senza body
  return res.status === 204 ? {} : ((await res.json()) as Record<string, unknown>);
}

// Nuovo: in lista con i tag. Già in lista: non tocco niente, nemmeno l'IP
// (chiunque può scrivere l'email di un altro nel form). Uscito: rientra col
// consenso di adesso; se si era disiscritto va in pending e gli arriva la
// mail di conferma.
// Leggo lo stato prima con una GET: più semplice che interpretare gli errori.
export async function subscribe(
  email: string,
  { ip, tags }: { ip: string | null; tags: string[] },
): Promise<MailchimpOutcome> {
  const { audienceId } = config();
  const path = memberPath(audienceId, email);

  const existing = await call("GET", `${path}?fields=status`);
  if (existing?.status === "subscribed" || existing?.status === "pending") {
    return "already";
  }

  // l'IP è la prova del consenso, Mailchimp lo mostra sulla scheda
  const member = { email_address: email, ...(ip ? { ip_signup: ip } : {}) };

  let outcome: MailchimpOutcome;
  try {
    // PUT crea o aggiorna: status per chi c'è già, status_if_new per i nuovi
    await call("PUT", path, {
      ...member,
      status: "subscribed",
      status_if_new: "subscribed",
    });
    outcome = "subscribed";
  } catch (error) {
    if (!(error instanceof MailchimpError)) throw error;

    if (error.title === INVALID_RESOURCE && /email/i.test(error.detail)) {
      return "rejected";
    }
    if (error.title !== COMPLIANCE_STATE) throw error;

    await call("PUT", path, {
      ...member,
      status: "pending",
      status_if_new: "pending",
    });
    outcome = "confirming";
  }

  await tag(path, tags, email);
  return outcome;
}

// Se i tag non vanno a buon fine l'iscrizione resta valida: solo log.
async function tag(path: string, tags: string[], email: string) {
  if (tags.length === 0) return;

  try {
    await call("POST", `${path}/tags`, {
      tags: tags.map((name) => ({ name, status: "active" })),
    });
  } catch (error) {
    console.error(`[mailchimp] tag non assegnati a ${email}`, error);
  }
}
