import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { isValidEmail, normalizeEmail } from "../email";
import { first } from "../params";

// Dove arriva chi si disiscrive: su Mailchimp la "Unsubscribe success page"
// dell'audience punta qui. La pagina non cancella niente, è solo la conferma.
// ?email= serve a far vedere quale indirizzo è stato tolto.
export const metadata: Metadata = {
  title: "Iscrizione cancellata — Rysonance",
  description: "L'indirizzo è stato tolto dalla wishlist di Rysonance.",
  // pagina di servizio, e avrebbe l'email nella query
  robots: { index: false, follow: false },
};

// La pagina è statica, l'indirizzo dalla query arriva in streaming.
function Removed({ email }: { email: string }) {
  return email ? (
    <>
      Abbiamo tolto <span className="font-bold text-white">{email}</span>{" "}
      dalla wishlist di Rysonance. Non ti scriveremo più.
    </>
  ) : (
    <>
      Abbiamo tolto il tuo indirizzo dalla wishlist di Rysonance. Non ti
      scriveremo più.
    </>
  );
}

async function RemovedFromQuery({
  searchParams,
}: {
  searchParams: PageProps<"/wishlist/unsubscribed">["searchParams"];
}) {
  const params = await searchParams;
  // arriva dall'URL: lo rivalido, e se non torna mostro la frase senza email
  const email = normalizeEmail(first(params.email));
  return <Removed email={isValidEmail(email) ? email : ""} />;
}

export default function Unsubscribed({
  searchParams,
}: PageProps<"/wishlist/unsubscribed">) {
  return (
    <main className="flex flex-1 flex-col bg-burgundy font-sans text-white">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pt-8 pb-10">
        <Link href="/" aria-label="Torna alla home di Rysonance" className="mx-auto">
          <Logo className="h-auto w-[14.25rem]" />
        </Link>

        <div className="my-auto py-12 text-center">
          <svg
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
            className="mx-auto size-8 text-gold"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM6.75 9.25a.75.75 0 0 0 0 1.5h6.5a.75.75 0 0 0 0-1.5h-6.5Z"
              clipRule="evenodd"
            />
          </svg>
          <h1 className="mt-5 text-[1.9375rem] leading-[0.97] font-extrabold">
            Iscrizione cancellata
          </h1>
          <p className="mt-4 text-[0.9375rem] leading-snug text-white/80">
            <Suspense fallback={<Removed email="" />}>
              <RemovedFromQuery searchParams={searchParams} />
            </Suspense>
          </p>
          <p className="mt-4 text-sm text-white/70">
            Se è stato un errore, o se cambi idea,{" "}
            <Link
              href="/wishlist"
              className="font-bold text-white underline underline-offset-2 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              puoi rimetterti in lista
            </Link>{" "}
            quando vuoi.
          </p>
        </div>
      </div>
    </main>
  );
}
