"use client";

import { Fragment, useId, useState } from "react";
import { FAQS } from "./faqs";
import { NARROW, WRAP } from "./wrap";

// Divide la risposta in paragrafi (riga vuota in faqs.ts) e tiene il numero
// della prima parola di ognuno, così le parole entrano in fila anche passando
// da un paragrafo all'altro.
function paragraphsOf(answer: string) {
  let start = 0;
  return answer.split(/\n\s*\n/).map((text) => {
    const words = text.trim().split(/\s+/);
    const paragraph = { words, start };
    start += words.length;
    return paragraph;
  });
}

// le risposte non cambiano: le dividiamo una volta sola
const FAQ_PARAGRAPHS = FAQS.map((faq) => {
  const list = paragraphsOf(faq.answer);
  const last = list[list.length - 1];
  return { list, total: last.start + last.words.length };
});

// ritardo della parola k su n: una ogni 30ms, ma tutte entro 700ms anche
// nelle risposte lunghe
const delayOf = (k: number, n: number) => 120 + k * Math.min(30, 700 / n);

// Le FAQ, ispirate a quelle di Motion UI ma senza librerie: un riquadro solo,
// una domanda aperta alla volta. L'apertura anima la riga della griglia da 0fr
// a 1fr, così l'altezza segue il testo senza misurarlo; il + diventa − e la
// risposta entra parola per parola, come la frase sul Void Monster.
//
// Le risposte stanno nella pagina anche chiuse, così le leggono Google e le IA;
// da chiuse sono inert. Pattern accordion di WAI-ARIA.
export function FaqSection() {
  // all'arrivo sono tutte chiuse
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();

  return (
    <div className={`${WRAP} ${NARROW} pt-16 lg:pt-40`}>
      <h2
        id="domande"
        className="text-[28px] leading-[0.97] font-extrabold lg:text-[2.25rem] lg:leading-[0.95]"
      >
        Domande frequenti
      </h2>

      <div className="mt-8 overflow-hidden rounded-[1.25rem] border border-white/10 bg-coal lg:mt-10">
        {FAQS.map((faq, i) => {
          const isOpen = open === i;
          const button = `${id}-domanda-${i}`;
          const panel = `${id}-risposta-${i}`;
          return (
            <div key={faq.question} className="border-b border-white/10 last:border-b-0">
              <h3>
                <button
                  id={button}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panel}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full cursor-pointer items-center justify-between gap-6 px-5 py-5 text-left text-[1.125rem] leading-tight font-bold transition-colors hover:bg-white/[0.03] focus-visible:bg-white/[0.05] focus-visible:outline-none lg:px-8 lg:py-6 lg:text-[1.375rem]"
                >
                  <span>{faq.question}</span>
                  <span aria-hidden="true" className="relative size-4 shrink-0 text-white/70">
                    <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-current" />
                    <span
                      className={`absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        isOpen ? "rotate-90" : "rotate-0"
                      }`}
                    />
                  </span>
                </button>
              </h3>
              <div
                id={panel}
                role="region"
                aria-labelledby={button}
                inert={!isOpen}
                className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                  isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <div className="max-w-[40rem] space-y-3 px-5 pb-6 text-[17px] leading-snug text-white/70 lg:space-y-4 lg:px-8 lg:pb-8 lg:text-[1.1875rem]">
                    {FAQ_PARAGRAPHS[i].list.map(({ words, start }, p) => (
                      <p key={p}>
                        {words.map((word, k) => (
                          <Fragment key={k}>
                            {/* spazi fuori dalle parole, sennò la riga non va a capo */}
                            {k > 0 && " "}
                            <span
                              style={{
                                transitionDelay: isOpen
                                  ? `${delayOf(start + k, FAQ_PARAGRAPHS[i].total)}ms`
                                  : "0ms",
                              }}
                              className={`inline-block transition-[opacity,translate] duration-500 ease-out motion-reduce:transition-none ${
                                isOpen ? "translate-y-0 opacity-100" : "translate-y-[0.3em] opacity-0"
                              }`}
                            >
                              {word}
                            </span>
                          </Fragment>
                        ))}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
