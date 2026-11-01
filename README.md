# NexTrans — ERP Transport & Logistique

Application web de gestion de transport, de flotte et de fret. Mode démonstration local par défaut, prêt à basculer vers Supabase.

## Démarrage rapide

```bash
cp .env.example .env.local
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

## Comptes de démonstration

Mot de passe commun : `Demo1234!`

| Rôle | E-mail |
|---|---|
| Administrateur | admin@nextrans.demo |
| Chauffeur | driver@nextrans.demo |
| Client | client@nextrans.demo |

Codes de suivi publics à tester : `NXT-26-1042`, `NXT-26-1044`, `NXT-26-1050`.

## Scripts

- `npm run dev` — serveur de développement
- `npm run build` — build de production
- `npm run lint` — lint ESLint
- `npm run typecheck` — vérification TypeScript
- `npm run test` — tests Vitest

## Architecture

- `src/app` — routes Next.js (App Router)
- `src/components` — UI, layout, motion
- `src/lib/demo` — store JSON local + seed
- `src/lib/data` — couche d’accès aux données (prête pour Supabase)
- `src/lib/pdf` — génération PDF
- `supabase/migrations` — schéma PostgreSQL + RLS + RPC
- `supabase/seed.sql` — données de démonstration Supabase

## Bascule vers Supabase

1. Créez un projet Supabase.
2. Appliquez `supabase/migrations/202610310001_init.sql` puis `202610310002_rls.sql`.
3. (Optionnel) Exécutez `supabase/seed.sql`.
4. Renseignez dans `.env.local` :
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
5. Passez `DATA_MODE=supabase`.

> Le mode démo stocke ses données dans `.data/nextrans-demo.json` (gitignored). Réinitialisable depuis Paramètres → Données de démonstration.

## Fonctionnalités supplémentaires

- **Carte flotte (admin)** : `/dashboard/map` affiche la position simulée de tous les chauffeurs en mission.
- **Assistance routière (chauffeur)** : chaque mission affiche la distance, le temps estimé et les stations mécaniciens/carburant à proximité.
- **Vidéo de fond (landing)** : déposez un fichier `public/videos/truck.mp4` (haute qualité, format MP4) pour activer la vidéo de fond de la page d’accueil. À défaut, un dégradé animé est affiché.

## Limites assumées

- Le mode démo est destiné au développement local (système de fichiers). Sur un hébergement serverless, les données ne persistent pas.
- L’authentification de démo n’est pas destinée à la production ; Supabase Auth + RLS prennent le relais.
- Le suivi GPS temps réel est simulé (itinéraire ville à ville) ; une intégration GPS réelle peut être ajoutée.
