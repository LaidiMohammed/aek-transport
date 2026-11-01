"use client";

import { motion } from "framer-motion";

export function ActivityChart({
  data,
}: {
  data: { label: string; created: number; delivered: number }[];
}) {
  const max = Math.max(1, ...data.map((d) => Math.max(d.created, d.delivered)));
  const width = 100;
  const barWidth = width / data.length;
  return (
    <div className="relative h-40 w-full">
      <svg viewBox={`0 0 ${width} 40`} preserveAspectRatio="none" className="h-full w-full">
        {data.map((d, i) => {
          const createdHeight = (d.created / max) * 34;
          const deliveredHeight = (d.delivered / max) * 34;
          const x = i * barWidth + barWidth * 0.15;
          const w = barWidth * 0.7;
          return (
            <g key={d.label}>
              <motion.rect
                initial={{ height: 0, y: 40 }}
                animate={{ height: createdHeight, y: 40 - createdHeight }}
                transition={{ duration: 0.8, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
                x={x}
                width={w / 2}
                rx={1.2}
                className="fill-primary/80"
              />
              <motion.rect
                initial={{ height: 0, y: 40 }}
                animate={{ height: deliveredHeight, y: 40 - deliveredHeight }}
                transition={{ duration: 0.8, delay: i * 0.06 + 0.1, ease: [0.22, 1, 0.36, 1] }}
                x={x + w / 2}
                width={w / 2}
                rx={1.2}
                className="fill-accent/80"
              />
            </g>
          );
        })}
      </svg>
      <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
        {data.map((d) => (
          <span key={d.label} className="flex-1 text-center">
            {d.label}
          </span>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-primary/80" /> Créées
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-sm bg-accent/80" /> Livrées
        </span>
      </div>
    </div>
  );
}
