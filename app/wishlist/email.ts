// Validazione condivisa tra action e pagina. Regex volutamente larga: serve a
// beccare gli errori di battitura, la verifica vera è la mail.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

// 254 = lunghezza massima di un indirizzo (RFC 5321)
export function isValidEmail(email: string): boolean {
  return email.length > 0 && email.length <= 254 && EMAIL.test(email);
}
