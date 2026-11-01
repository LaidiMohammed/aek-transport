"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function TrackingSearch({
  compact = false,
  defaultValue = "",
}: {
  compact?: boolean;
  defaultValue?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const code = value.trim();
    if (!code) return;
    router.push(`/track/${encodeURIComponent(code)}`);
  }

  return (
    <form onSubmit={submit} className={`flex gap-2 ${compact ? "" : "w-full max-w-md"}`}>
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="NXT-26-1042"
          className="pl-10"
          aria-label="Numéro de suivi"
        />
      </div>
      <Button type="submit" size={compact ? "sm" : "default"}>
        Suivre
      </Button>
    </form>
  );
}
