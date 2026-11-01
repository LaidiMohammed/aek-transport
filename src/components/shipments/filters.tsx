"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SHIPMENT_STATUS_LABELS } from "@/lib/constants";

export function ShipmentFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState(params.get("status") ?? "all");

  function apply(event?: React.FormEvent) {
    event?.preventDefault();
    const next = new URLSearchParams();
    if (q) next.set("q", q);
    if (status && status !== "all") next.set("status", status);
    router.push(`/dashboard/shipments?${next.toString()}`);
  }

  return (
    <form onSubmit={apply} className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tracking, destinataire, ville…"
          className="pl-9"
        />
      </div>
      <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-48">
        <option value="all">Tous les statuts</option>
        {Object.entries(SHIPMENT_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Select>
      <Button type="submit" variant="secondary">
        Filtrer
      </Button>
    </form>
  );
}
