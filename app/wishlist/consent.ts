// IP da cui è stato dato il consenso (GDPR art. 7.1). Va su Mailchimp come
// ip_signup, insieme all'ora che Mailchimp salva da sé.
import { isIP } from "node:net";
import { headers } from "next/headers";

// Solo un IP valido: con un ip_signup malformato Mailchimp rifiuta tutta l'iscrizione.
export async function readConsentIp(): Promise<string | null> {
  const list = await headers();

  // primo della catena di x-forwarded-for, poi x-real-ip. Sono header, quindi
  // falsificabili: è un indizio, non una prova.
  const forwarded = list.get("x-forwarded-for")?.split(",")[0]?.trim();
  const candidate = forwarded || list.get("x-real-ip")?.trim() || "";

  return isIP(candidate) ? candidate : null;
}
