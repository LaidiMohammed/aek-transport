import Link from "next/link";
import { Truck, Search } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-6xl font-bold text-primary">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold tracking-tight sm:text-3xl">
        Page introuvable
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        La page que vous cherchez n’existe pas ou a été déplacée. Vérifiez l’URL ou revenez à
        l’accueil.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Truck className="h-4 w-4" />
          Retour à l’accueil
        </Link>
        <Link
          href="/track"
          className="inline-flex items-center gap-2 rounded-xl border border-border/60 bg-white/[0.03] px-4 py-2.5 text-sm font-medium transition-colors hover:bg-white/[0.06]"
        >
          <Search className="h-4 w-4" />
          Suivre un colis
        </Link>
      </div>
    </div>
  );
}
