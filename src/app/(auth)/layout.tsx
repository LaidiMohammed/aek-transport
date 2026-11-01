import { Logo } from "@/components/layout/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="grid-bg absolute inset-0 opacity-40" />
      <div className="relative mx-auto grid min-h-screen max-w-6xl items-center gap-10 px-4 py-10 lg:grid-cols-2">
        <div className="hidden flex-col justify-center lg:flex">
          <Logo size="lg" />
          <h1 className="mt-8 font-display text-4xl font-bold tracking-tight">
            Pilotez votre transport
            <br />
            <span className="text-primary">
              avec précision.
            </span>
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Missions, flotte, chauffeurs, suivi et facturation dans un seul outil pensé pour
            le terrain.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-3 max-w-md">
            {[
              { label: "Missions actives", value: "24" },
              { label: "Véhicules dispo", value: "12" },
              { label: "Chauffeurs", value: "8" },
              { label: "Livraisons ce mois", value: "142" },
            ].map((stat) => (
              <div key={stat.label} className="glass rounded-2xl p-4">
                <p className="font-display text-2xl font-bold">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-center lg:justify-end">{children}</div>
      </div>
    </div>
  );
}
