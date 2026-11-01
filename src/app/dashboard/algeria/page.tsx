import { AlgeriaExplorer } from "@/components/maps/algeria-explorer";


export default function AlgeriaMapPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">Cartographie</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Carte de l’Algérie</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          58 wilayas, recherche de communes/lieux et points d’intérêt (ponts, stations-service) via OpenStreetMap.
        </p>
      </div>
      <AlgeriaExplorer />
    </div>
  );
}
