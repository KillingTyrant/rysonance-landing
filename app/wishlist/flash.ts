// Due cose che dopo il redirect servono ma nell'URL non devono stare: l'email
// da rimettere nel campo dopo un errore e il segno che l'iscrizione è appena
// avvenuta davvero (per la conversione di Google Ads). Nell'URL l'email
// finirebbe nella cronologia, nei log e, col tag di Google, a Google.
// Cookie tecnici, solo lato server, durano due minuti.
import { cookies } from "next/headers";

const EMAIL_COOKIE = "wishlist_email";
const JOINED_COOKIE = "wishlist_joined";

const OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 120,
  path: "/",
} as const;

export async function rememberEmail(email: string) {
  (await cookies()).set(EMAIL_COOKIE, email.slice(0, 254), OPTIONS);
}

export async function markJoined() {
  const jar = await cookies();
  jar.set(JOINED_COOKIE, "1", OPTIONS);
  jar.delete(EMAIL_COOKIE);
}

export async function readFlash() {
  const jar = await cookies();
  return {
    email: (jar.get(EMAIL_COOKIE)?.value ?? "").slice(0, 254),
    justJoined: jar.get(JOINED_COOKIE)?.value === "1",
  };
}
