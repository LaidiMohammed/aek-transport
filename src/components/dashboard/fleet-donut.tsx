"use client";

import { motion } from "framer-motion";
import { VEHICLE_STATUS_LABELS } from "@/lib/constants";

const COLORS: Record<string, string> = {
  available: "#34d399",
  in_transit: "#38bdf8",
  maintenance: "#fbbf24",
};

export function FleetDonut({ fleet }: { fleet: Record<string, number> }) {
  const total = Object.values(fleet).reduce((a, b) => a + b, 0) || 1;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = Object.entries(fleet).map(([key, value]) => {
    const length = (value / total) * circumference;
    const segment = { key, value, length, offset };
    offset += length;
    return segment;
  });

  return (
    <div className="flex items-center gap-6">
      <div className="relative h-32 w-32 shrink-0">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90">
          <circle cx="64" cy="64" r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="14" />
          {segments.map((seg) => (
            <motion.circle
              key={seg.key}
              cx="64"
              cy="64"
              r={radius}
              fill="none"
              stroke={COLORS[seg.key]}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={`${seg.length} ${circumference - seg.length}`}
              strokeDashoffset={-seg.offset}
              initial={{ strokeDasharray: `0 ${circumference}` }}
              animate={{ strokeDasharray: `${seg.length} ${circumference - seg.length}` }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl font-bold">{total}</span>
          <span className="text-[10px] text-muted-foreground">véhicules</span>
        </div>
      </div>
      <div className="space-y-2">
        {segments.map((seg) => (
          <div key={seg.key} className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[seg.key] }} />
            <span className="text-muted-foreground">{VEHICLE_STATUS_LABELS[seg.key as keyof typeof VEHICLE_STATUS_LABELS]}</span>
            <span className="ml-auto font-semibold">{seg.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
