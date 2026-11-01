"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { useState } from "react";
import { loginAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/layout/logo";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/constants";
import { cn } from "@/lib/utils";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" size="lg" disabled={pending}>
      {pending ? "Connexion…" : "Se connecter"}
    </Button>
  );
}

export default function LoginPage() {
  const [state, formAction] = useActionState(loginAction, null);
  const [email, setEmail] = useState(DEMO_ACCOUNTS[2].email);
  const [password, setPassword] = useState(DEMO_PASSWORD);

  return (
    <div className="glass-strong w-full max-w-md rounded-3xl p-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <Logo size="md" />
        <h1 className="mt-4 font-display text-2xl font-bold">Bon retour</h1>
        <p className="mt-1 text-sm text-muted-foreground">Connectez-vous à votre espace NexTrans</p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Adresse e-mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Mot de passe</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {state?.error && (
          <div className="rounded-xl border border-rose-300/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
            {state.error}
          </div>
        )}
        <SubmitButton />
      </form>

      <div className="mt-6">
        <p className="mb-3 text-center text-xs font-medium uppercase tracking-widest text-muted-foreground">
          Comptes de démonstration
        </p>
        <div className="grid gap-2">
          {DEMO_ACCOUNTS.map((account) => (
            <button
              key={account.email}
              type="button"
              onClick={() => {
                setEmail(account.email);
                setPassword(DEMO_PASSWORD);
              }}
              className={cn(
                "flex items-center justify-between rounded-xl border border-border/60 bg-white/[0.03] px-3 py-2 text-left text-sm transition-colors hover:bg-white/[0.06]",
              )}
            >
              <span className="font-medium">{account.label}</span>
              <span className="font-mono text-xs text-muted-foreground">{account.email}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Pas encore de compte ?{" "}
        <a href="/register" className="font-medium text-primary hover:underline">
          Créer un compte
        </a>
      </p>
    </div>
  );
}
