"use client";

import { useEffect } from "react";
import { SIGNUP_CONVERSION } from "./google-ads";

// una volta per pagina: in sviluppo React monta gli effetti due volte
let sent = false;

// Montato solo nella conferma del form inviato, e solo se l'iscrizione è
// appena avvenuta davvero (cookie messo dall'action, vedi flash.ts).
export function SignupConversion() {
  useEffect(() => {
    if (sent) return;
    sent = true;

    // via joined e form dall'indirizzo: ricaricando si torna al form e la
    // conversione non si conta due volte
    const url = new URL(window.location.href);
    url.searchParams.delete("joined");
    url.searchParams.delete("form");
    window.history.replaceState(null, "", url);

    if (SIGNUP_CONVERSION) {
      window.gtag?.("event", "conversion", { send_to: SIGNUP_CONVERSION });
    }
  }, []);

  return null;
}
