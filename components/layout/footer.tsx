import Link from "next/link";
import { Logo } from "@/components/logo";
import { COOKIE_POLICY_URL, PRIVACY_POLICY_URL } from "./iubenda";

// Footer. Le classi iubenda-* fanno aprire le policy in sovrimpressione.
export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-coal font-sans text-white/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 py-8 text-xs sm:flex-row sm:justify-between lg:px-10">
        <Link href="/" aria-label="Rysonance, torna alla home">
          <Logo className="h-5 w-auto text-white" />
        </Link>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <p>© 2026 Rysonance</p>
          <Link
            href="/wishlist"
            className="underline underline-offset-2 hover:text-white"
          >
            Wishlist
          </Link>
          {/* iubenda modifica questi link prima dell'idratazione */}
          <a
            href={PRIVACY_POLICY_URL}
            className="iubenda-white iubenda-noiframe iubenda-embed hover:underline"
            title="Privacy Policy"
            suppressHydrationWarning
          >
            Privacy Policy
          </a>
          <a
            href={COOKIE_POLICY_URL}
            className="iubenda-white iubenda-noiframe iubenda-embed hover:underline"
            title="Cookie Policy"
            suppressHydrationWarning
          >
            Cookie Policy
          </a>
        </div>
      </div>
    </footer>
  );
}
