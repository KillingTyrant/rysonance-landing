import Script from "next/script";
import { GOOGLE_ADS_ID } from "./google-ads";

// Lo script di Google, solo nelle pagine della landing: la pagina della
// disiscrizione ha l'email nell'URL e non deve arrivare a Google.
// Consenso e config sono già all'inizio del body (GOOGLE_TAG_SETUP nel layout).
export function GoogleTag() {
  if (!GOOGLE_ADS_ID) return null;
  return (
    <Script
      src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
      strategy="afterInteractive"
    />
  );
}
