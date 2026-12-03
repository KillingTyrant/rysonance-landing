import { Suspense } from "react";
import { NO_ATTRIBUTION, readAttribution } from "@/app/wishlist/attribution";
import { readFlash } from "@/app/wishlist/flash";
import type { FormOrigin } from "@/app/wishlist/form";
import { readOutcome } from "@/app/wishlist/outcome";
import { WishlistForm } from "./wishlist-form";

type Params = Record<string, string | string[] | undefined>;

// Il form dentro le pagine statiche (cacheComponents). La pagina arriva già
// pronta col form vuoto; il form con l'esito e l'attribuzione di questa visita
// arriva subito dopo nella stessa risposta e prende il suo posto.
// Senza JS resta quello vuoto: ci si iscrive lo stesso ma non si vede l'esito.
export function LiveWishlistForm({
  origin,
  searchParams,
  className,
}: {
  origin: FormOrigin;
  searchParams: Promise<Params>;
  className?: string;
}) {
  return (
    <Suspense
      fallback={
        <WishlistForm
          origin={origin}
          tone="dark"
          outcome={readOutcome({})}
          attribution={NO_ATTRIBUTION}
          className={className}
        />
      }
    >
      <FormForThisVisit origin={origin} searchParams={searchParams} className={className} />
    </Suspense>
  );
}

async function FormForThisVisit({
  origin,
  searchParams,
  className,
}: {
  origin: FormOrigin;
  searchParams: Promise<Params>;
  className?: string;
}) {
  const params = await searchParams;
  const flash = await readFlash();
  return (
    <WishlistForm
      origin={origin}
      tone="dark"
      outcome={{ ...readOutcome(params), email: flash.email }}
      justJoined={flash.justJoined}
      // utm e referrer vanno letti qui, dopo il POST non ci sono più
      attribution={await readAttribution(params)}
      className={className}
    />
  );
}
