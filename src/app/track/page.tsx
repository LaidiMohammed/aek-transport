import { TrackingSearch } from "@/components/tracking/tracking-search";

export default function TrackPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="grid-bg absolute inset-0 opacity-40" />
      <div className="relative mx-auto max-w-3xl px-4 py-24">
        <div className="text-center">
          <p className="text-xs font-medium uppercase tracking-widest text-primary">Suivi public</p>
          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
            Où est votre colis ?
          </h1>
          <p className="mt-4 text-muted-foreground">
            Saisissez votre numéro de suivi pour voir le statut en temps réel.
          </p>
        </div>
        <div className="mt-10 flex justify-center">
          <TrackingSearch />
        </div>
        <div className="mt-12 grid gap-3 sm:grid-cols-3">
          {["NXT-26-1042", "NXT-26-1044", "NXT-26-1050"].map((code) => (
            <a
              key={code}
              href={`/track/${code}`}
              className="glass rounded-2xl px-4 py-3 text-center font-mono text-sm text-primary transition-colors hover:bg-white/[0.06]"
            >
              {code}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
