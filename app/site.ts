// Dati del sito usati in più posti (metadata, robots, sitemap, JSON-LD, llms.txt).
// Uso il dominio di produzione per i link assoluti, VERCEL_URL solo come ripiego.
const productionHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

export const SITE_URL = productionHost
  ? `https://${productionHost}`
  : "http://localhost:3000";

export const SITE_NAME = "Rysonance";

// Il titolo deve restare sotto ~580px in Arial 20px, sennò Google lo taglia
// (ora è 559px). La descrizione sotto i 160 caratteri.
export const SITE_TITLE =
  "Rysonance — Il gioco di ruolo dove ogni avventura è connessa";

export const SITE_DESCRIPTION =
  "Vuoi iniziare a giocare di ruolo da tavolo? Rysonance è il GdR facile e intuitivo, con un’esperienza digitale che connette il tuo party a un mondo condiviso.";

// la frase dell'hero, usata in llms.txt
export const SITE_SUMMARY =
  "Rysonance è il gioco di ruolo da tavolo che abbatte le barriere di ingresso con un’esperienza digitale facile, profonda ed intuitiva. Che tu sia un principiante o un veterano, puoi vivere un’avventura in un gioco connesso dove le tue azioni e quelle dei tuoi amici influenzano il mondo di gioco.";
