"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { findShipmentByTrackingAction } from "@/app/actions/shipments";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrCode, Camera, CameraOff, Search } from "lucide-react";

export default function ScanPage() {
  const router = useRouter();
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scannerRef = useRef<any>(null);
  const regionId = "nextrans-qr-reader";

  async function start() {
    setError(null);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = new Html5Qrcode(regionId);
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 240, height: 240 } },
        async (decodedText) => {
          await stop();
          const id = await findShipmentByTrackingAction(decodedText);
          if (id) router.push(`/driver/missions/${id}`);
          else setError(`Code non reconnu : ${decodedText}`);
        },
        () => {},
      );
      setScanning(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d’accéder à la caméra");
    }
  }

  async function stop() {
    try {
      if (scannerRef.current) {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      }
    } catch {
      // ignore
    }
    scannerRef.current = null;
    setScanning(false);
  }

  async function handleManual(event: React.FormEvent) {
    event.preventDefault();
    if (!manual.trim()) return;
    const id = await findShipmentByTrackingAction(manual.trim());
    if (id) router.push(`/driver/missions/${id}`);
    else setError(`Code non reconnu : ${manual}`);
  }

  useEffect(() => {
    return () => {
      stop();
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium uppercase tracking-widest text-primary">Scan</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight">Scanner un colis</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pointez la caméra vers le QR code de la mission.
        </p>
      </div>

      <div className="glass rounded-3xl p-5">
        <div
          id={regionId}
          className="mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl bg-black/40"
        />
        <div className="mt-4 flex items-center justify-center gap-3">
          {!scanning ? (
            <Button onClick={start}>
              <Camera className="h-4 w-4" />
              Démarrer la caméra
            </Button>
          ) : (
            <Button variant="secondary" onClick={stop}>
              <CameraOff className="h-4 w-4" />
              Arrêter
            </Button>
          )}
        </div>
        {error && (
          <div className="mt-4 rounded-xl border border-rose-300/30 bg-rose-400/10 px-3 py-2 text-sm text-rose-200">
            {error}
          </div>
        )}
      </div>

      <div className="glass rounded-3xl p-5">
        <h2 className="font-display text-lg font-semibold">Saisie manuelle</h2>
        <p className="mt-1 text-sm text-muted-foreground">Si la caméra n’est pas disponible.</p>
        <form onSubmit={handleManual} className="mt-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={manual}
              onChange={(e) => setManual(e.target.value)}
              placeholder="NXT-26-1042"
              className="pl-9"
            />
          </div>
          <Button type="submit">
            <QrCode className="h-4 w-4" />
            Ouvrir
          </Button>
        </form>
      </div>
    </div>
  );
}
