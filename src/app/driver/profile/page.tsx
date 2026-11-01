import { requireDriver } from "@/lib/auth/session";
import { getUserById } from "@/lib/data";
import { ProfileForm } from "@/components/account/profile-form";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon } from "lucide-react";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export default async function DriverProfilePage() {
  const session = await requireDriver();
  const user = await getUserById(session.id);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">Profil</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Mon compte</h1>
      </div>

      <div className="glass rounded-3xl p-6">
        <div className="mb-4 flex items-center gap-2">
          <UserIcon className="h-5 w-5 text-primary" />
          <h2 className="font-display text-lg font-semibold">Informations</h2>
        </div>
        <ProfileForm defaultName={user?.fullName ?? ""} defaultPhone={user?.phone ?? ""} />
      </div>

      <div className="glass rounded-3xl p-6">
        <h2 className="font-display text-lg font-semibold">Apparence</h2>
        <p className="mt-1 text-sm text-muted-foreground">Thème sombre ou clair.</p>
        <div className="mt-4">
          <ThemeToggle />
        </div>
      </div>

      <div className="glass rounded-3xl p-6">
        <h2 className="font-display text-lg font-semibold">Session</h2>
        <p className="mt-1 text-sm text-muted-foreground">Déconnexion de l’espace chauffeur.</p>
        <form action={logoutAction} className="mt-4">
          <Button variant="secondary" type="submit">
            <LogOut className="h-4 w-4" />
            Se déconnecter
          </Button>
        </form>
      </div>
    </div>
  );
}
