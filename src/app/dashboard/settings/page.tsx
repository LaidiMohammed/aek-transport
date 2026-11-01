import { requireAdmin } from "@/lib/auth/session";
import { getUserById } from "@/lib/data";
import { ProfileForm } from "@/components/account/profile-form";
import { resetDemoDataAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Database, ShieldCheck, Palette } from "lucide-react";

export default async function SettingsPage() {
  const session = await requireAdmin();
  const user = await getUserById(session.id);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">Paramètres</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Configuration</h1>
        <p className="mt-1 text-sm text-muted-foreground">Profil, apparence et données de démonstration.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h2 className="font-display text-lg font-semibold">Profil administrateur</h2>
          </div>
          <ProfileForm defaultName={user?.fullName ?? ""} defaultPhone={user?.phone ?? ""} />
        </div>

        <div className="glass rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <Palette className="h-5 w-5 text-accent" />
            <h2 className="font-display text-lg font-semibold">Apparence</h2>
          </div>
          <p className="text-sm text-muted-foreground">Basculez entre le thème sombre et clair.</p>
          <div className="mt-4">
            <ThemeToggle />
          </div>
        </div>
      </div>

      <div className="glass rounded-3xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <Database className="h-5 w-5 text-amber-400" />
          <h2 className="font-display text-lg font-semibold">Données de démonstration</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          Réinitialise toutes les données de démo (missions, véhicules, chauffeurs, factures) à leur état initial.
        </p>
        <form action={resetDemoDataAction} className="mt-4">
          <Button variant="destructive" type="submit">
            Réinitialiser les données
          </Button>
        </form>
      </div>

      <div className="glass rounded-3xl p-6">
        <h2 className="font-display text-lg font-semibold">Bascule vers Supabase</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Le schéma SQL complet est disponible dans <code className="rounded bg-white/5 px-1.5 py-0.5">supabase/migrations/</code>.
          Pour connecter un projet Supabase, renseignez les variables <code className="rounded bg-white/5 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
          et <code className="rounded bg-white/5 px-1.5 py-0.5">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> dans <code className="rounded bg-white/5 px-1.5 py-0.5">.env.local</code>,
          puis passez <code className="rounded bg-white/5 px-1.5 py-0.5">DATA_MODE=supabase</code>.
        </p>
      </div>
    </div>
  );
}
