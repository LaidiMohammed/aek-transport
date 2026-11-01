"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  QrCode,
  ClipboardCheck,
  User as UserIcon,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import type { AuthSessionUser } from "@/lib/types";

const navItems = [
  { href: "/driver", label: "Aujourd’hui", icon: LayoutDashboard },
  { href: "/driver/scan", label: "Scanner", icon: QrCode },
  { href: "/driver/checklist", label: "Checklist", icon: ClipboardCheck },
  { href: "/driver/profile", label: "Profil", icon: UserIcon },
];

export function DriverShell({ user, children }: { user: AuthSessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Logo size="sm" />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="rounded-xl p-2 text-muted-foreground hover:bg-white/5 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-6 pb-24">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-3xl items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/driver" ? pathname === "/driver" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[11px] font-medium transition-colors ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="glass-strong absolute inset-y-0 right-0 w-72 border-l border-border/60 p-5">
            <button
              type="button"
              className="absolute right-3 top-3 rounded-full p-2 text-muted-foreground hover:bg-white/5"
              onClick={() => setOpen(false)}
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mt-8 flex items-center gap-3">
              <Avatar name={user.fullName} size="md" />
              <div className="min-w-0">
                <p className="truncate font-medium">{user.fullName}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <form action={logoutAction} className="mt-6">
              <Button variant="secondary" className="w-full" type="submit">
                <LogOut className="h-4 w-4" />
                Déconnexion
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
