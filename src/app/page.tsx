"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Boxes, FileText, QrCode, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LandingNav } from "@/components/layout/landing-nav";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { ScrollScale } from "@/components/motion/scroll-scale";
import { TiltCard } from "@/components/motion/tilt-card";
import { TrackingSearch } from "@/components/tracking/tracking-search";

const features = [
  {
    icon: Truck,
    title: "Flotte connectée",
    description: "Véhicules, statuts, capacité et maintenance en temps réel.",
    span: "md:col-span-4 md:row-span-2",
  },
  {
    icon: Boxes,
    title: "Missions & fret",
    description: "Création, affectation, statuts et historique horodaté.",
    span: "md:col-span-4",
  },
  {
    icon: QrCode,
    title: "Scan QR terrain",
    description: "Le chauffeur met à jour la livraison en un geste.",
    span: "md:col-span-4",
  },
  {
    icon: FileText,
    title: "Documents PDF",
    description: "Contrats, bordereaux et factures générés automatiquement.",
    span: "md:col-span-5",
  },
  {
    icon: ShieldCheck,
    title: "Rôles & sécurité",
    description: "Admin, chauffeur et client, chacun son espace.",
    span: "md:col-span-7",
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <LandingNav />

      <section className="relative min-h-screen flex items-center overflow-hidden">
        <iframe
          className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover opacity-45"
          src="https://www.youtube.com/embed/3yK-sG7Gtbc?autoplay=1&mute=1&loop=1&playlist=3yK-sG7Gtbc&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1"
          title="Fond vidéo camion"
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/40 via-background/70 to-background" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-10%,rgba(37,99,235,0.25),transparent_70%)]" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ScrollReveal>
              <Badge variant="primary" className="mb-6">
                <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                ERP transport nouvelle génération
              </Badge>
            </ScrollReveal>
            <ScrollScale from={0.94} to={1.02}>
              <h1 className="font-display text-5xl font-bold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
                La logistique,
                <br />
                <span className="text-primary">sans friction.</span>
              </h1>
            </ScrollScale>
            <ScrollReveal delay={0.15}>
              <p className="mt-6 max-w-xl text-lg text-muted-foreground">
                NexTrans unifie flotte, chauffeurs, fret, suivi et facturation dans une
                plateforme pensée pour le terrain. Une mission créée, une livraison confirmée,
                une facture générée.
              </p>
            </ScrollReveal>
            <ScrollReveal delay={0.25}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/register">
                  <Button size="xl">
                    Démarrer gratuitement
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="xl" variant="secondary">
                    Voir la démo
                  </Button>
                </Link>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={0.35}>
              <div className="mt-10">
                <p className="mb-3 text-xs font-medium uppercase tracking-widest text-muted-foreground">
                  Suivre un colis
                </p>
                <TrackingSearch />
                <p className="mt-2 text-xs text-muted-foreground">
                  Exemple : <span className="font-mono text-foreground/70">NXT-26-1042</span>
                </p>
              </div>
            </ScrollReveal>
          </div>

          <div className="lg:col-span-5">
            <ScrollScale from={0.92} to={1.04}>
              <TiltCard className="relative" intensity={6}>
                <div className="glass-strong relative overflow-hidden rounded-3xl p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground">Mission en cours</p>
                      <p className="font-display text-lg font-semibold">NXT-26-1042</p>
                    </div>
                    <Badge variant="info">En transit</Badge>
                  </div>
                  <div className="space-y-3">
                    {[
                      { label: "Paris → Lyon", value: "420 kg · 890 €" },
                      { label: "Chauffeur", value: "Karim Haddad" },
                      { label: "Véhicule", value: "Mercedes Actros 2545" },
                      { label: "ETA", value: "Aujourd’hui 18:30" },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5">
                        <span className="text-xs text-muted-foreground">{row.label}</span>
                        <span className="text-sm font-medium">{row.value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "62%" }}
                      transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
                      className="h-full rounded-full bg-primary"
                    />
                  </div>
                  <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    Position mise à jour il y a 2 min
                  </div>
                </div>
              </TiltCard>
            </ScrollScale>
          </div>
        </div>
      </div>
      </section>

      <section id="produit" className="mx-auto max-w-6xl px-4 py-20">
        <ScrollReveal>
          <div className="mb-12 max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-widest text-primary">Produit</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Une seule plateforme pour toute la chaîne logistique.
            </h2>
            <p className="mt-4 text-muted-foreground">
              De la création de la mission à la facture, NexTrans garde tout le monde aligné :
              administrateur, chauffeur et client.
            </p>
          </div>
        </ScrollReveal>
        <div className="grid auto-rows-[160px] grid-cols-1 gap-4 md:grid-cols-12">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <ScrollReveal key={feature.title} delay={index * 0.08} className={feature.span}>
                <TiltCard className="h-full">
                  <div className="group relative h-full overflow-hidden rounded-3xl border border-border/60 bg-white/[0.03] p-6 transition-all hover:border-primary/40">
                    <Icon className="h-7 w-7 text-primary" />
                    <h3 className="mt-4 font-display text-xl font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
                  </div>
                </TiltCard>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      <section id="solutions" className="mx-auto max-w-6xl px-4 py-20">
        <ScrollReveal>
          <div className="glass-strong relative overflow-hidden rounded-[2.5rem] p-8 sm:p-12">
            <div className="grid gap-10 lg:grid-cols-2">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-primary">Solutions</p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                  Pensé pour le terrain, pas pour un bureau.
                </h2>
                <p className="mt-4 text-muted-foreground">
                  Interface mobile pour les chauffeurs, tableau de bord pour les administrateurs,
                  portail pour les clients. Chacun voit ce dont il a besoin.
                </p>
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  {[
                    { title: "Checklists sécurité", text: "Contrôle avant départ, horodaté." },
                    { title: "PDF automatiques", text: "Contrats, bordereaux, factures." },
                    { title: "Scan QR", text: "Mise à jour en un geste." },
                    { title: "Multi-rôles", text: "Admin, chauffeur, client." },
                  ].map((item) => (
                    <div key={item.title} className="flex gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                        <BadgeCheck className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { name: "Karim Haddad", status: "En transit · Paris → Lyon" },
                  { name: "Sofia Marchetti", status: "Livré · Marseille → Toulouse" },
                  { name: "Yann Le Goff", status: "Pris en charge · Nantes → Paris" },
                  { name: "Aïcha Diallo", status: "En transit · Strasbourg → Dijon" },
                ].map((driver, i) => (
                  <motion.div
                    key={driver.name}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1, duration: 0.5 }}
                    className="glass flex items-center gap-3 rounded-2xl p-4"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary">
                      {driver.name.split(" ").map((p) => p[0]).join("")}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{driver.name}</p>
                      <p className="text-xs text-muted-foreground">{driver.status}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      <section id="suivi" className="mx-auto max-w-6xl px-4 py-20">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <ScrollReveal>
              <p className="text-xs font-medium uppercase tracking-widest text-primary">Suivi</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Un numéro, un statut, une certitude.
              </h2>
              <p className="mt-4 text-muted-foreground">
                Le client suit son colis sans créer de compte. Timeline horodatée,
                carte et justificatif téléchargeable.
              </p>
              <div className="mt-8">
                <TrackingSearch />
              </div>
            </ScrollReveal>
          </div>
          <div className="lg:col-span-7">
            <ScrollReveal delay={0.1}>
              <div className="glass-strong rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">NXT-26-1042</p>
                    <p className="font-display text-lg font-semibold">Paris → Lyon</p>
                  </div>
                  <Badge variant="info">En transit</Badge>
                </div>
                <div className="mt-6 space-y-4">
                  {[
                    { label: "Mission créée", time: "Hier 16:00", done: true },
                    { label: "Colis pris en charge", time: "Aujourd’hui 08:00", done: true },
                    { label: "En route vers Lyon", time: "Aujourd’hui 14:00", done: true },
                    { label: "Livraison", time: "Prévue 18:30", done: false },
                  ].map((step, i) => (
                    <div key={step.label} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                            step.done
                              ? "border-primary/40 bg-primary/20 text-primary"
                              : "border-border/60 bg-white/5 text-muted-foreground"
                          }`}
                        >
                          {step.done ? "✓" : i + 1}
                        </div>
                        {i < 3 && <div className="mt-1 h-6 w-px bg-border/60" />}
                      </div>
                      <div className="pb-2">
                        <p className="text-sm font-medium">{step.label}</p>
                        <p className="text-xs text-muted-foreground">{step.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      <section id="roles" className="mx-auto max-w-6xl px-4 py-20">
        <ScrollReveal>
          <div className="mb-12 text-center">
            <p className="text-xs font-medium uppercase tracking-widest text-primary">Rôles</p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
              Trois espaces, une seule vérité.
            </h2>
          </div>
        </ScrollReveal>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { role: "Administrateur", text: "Vue globale, missions, flotte, chauffeurs, checklists, factures." },
            { role: "Chauffeur", text: "Missions du jour, checklist, scan QR et confirmation de livraison." },
            { role: "Client", text: "Suivi des colis, documents et factures en un clic." },
          ].map((card, i) => (
            <ScrollReveal key={card.role} delay={i * 0.1}>
              <TiltCard>
                <div className="glass group relative h-full rounded-3xl p-7 transition-all hover:border-primary/40">
                  <h3 className="font-display text-xl font-semibold">{card.role}</h3>
                  <p className="mt-3 text-sm text-muted-foreground">{card.text}</p>
                  <Link href="/login" className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Accéder
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </TiltCard>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20">
        <ScrollReveal>
          <div className="glass-strong relative overflow-hidden rounded-[2.5rem] p-10 text-center sm:p-16">
            <div className="relative">
              <h2 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
                Prêt à reprendre le contrôle ?
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
                Comptes de démonstration disponibles instantanément. Aucune carte bancaire.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Link href="/register">
                  <Button size="xl">Créer un compte</Button>
                </Link>
                <Link href="/login">
                  <Button size="xl" variant="secondary">
                    Se connecter
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-7 w-7 items-center justify-center rounded-xl bg-primary font-display text-sm font-bold text-primary-foreground shadow-lg shadow-primary/30">
              N
            </div>
            <span className="font-display font-semibold tracking-tight text-base">
              Nex<span className="text-primary">Trans</span>
            </span>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} NexTrans — ERP transport & logistique
          </p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <a href="#produit" className="hover:text-foreground">Produit</a>
            <Link href="/track" className="hover:text-foreground">Suivi</Link>
            <Link href="/login" className="hover:text-foreground">Connexion</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
