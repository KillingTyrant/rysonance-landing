// Google Ads: ID dell'account (AW-…) ed etichetta della conversione
// "iscrizione alla wishlist", da Obiettivi → Conversioni. Senza le due
// variabili il tag non si carica e la conversione non parte.
// Il formato si controlla perché i valori finiscono dentro uno script.
const id = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID ?? "";
const label = process.env.NEXT_PUBLIC_GOOGLE_ADS_SIGNUP_LABEL ?? "";

export const GOOGLE_ADS_ID = /^AW-\d+$/.test(id) ? id : "";

export const SIGNUP_CONVERSION =
  GOOGLE_ADS_ID && /^[\w-]+$/.test(label) ? `${GOOGLE_ADS_ID}/${label}` : "";

// Prepara gtag all'inizio del body. Il consenso negato di default lo mette
// iubenda, nell'head e prima di tutto (in iubenda è attivo "Google Consent
// Mode"), poi lo aggiorna quando la persona sceglie nel banner. Se un giorno
// quell'opzione si spegne, lo mettiamo noi: tutto negato finché non sceglie.
// Senza consenso Google riceve solo segnali anonimi, senza cookie.
// Non sta nell'head perché iubenda ci infila core-it.js prima che React
// idrati, React lo scambia per questo script e ridisegna tutta la pagina.
export const GOOGLE_TAG_SETUP = GOOGLE_ADS_ID
  ? `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}` +
    `if(!dataLayer.some(function(a){return a[0]==='consent'&&a[1]==='default'})){` +
    `gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});` +
    `gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',true)}` +
    `gtag('js',new Date());gtag('config','${GOOGLE_ADS_ID}');`
  : "";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}
