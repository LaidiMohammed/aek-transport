import { cn } from "@/lib/utils";

export function Logo({
  size = "md",
  showWordmark = true,
  className,
}: {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
}) {
  const sizes = {
    sm: { mark: "h-7 w-7 text-sm", text: "text-base" },
    md: { mark: "h-9 w-9 text-base", text: "text-lg" },
    lg: { mark: "h-12 w-12 text-xl", text: "text-2xl" },
  };
  const s = sizes[size];
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div
        className={cn(
          "relative flex items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent font-display font-bold text-primary-foreground shadow-lg shadow-primary/30",
          s.mark,
        )}
      >
        <span className="relative z-10">N</span>
        <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent" />
      </div>
      {showWordmark && (
        <span className={cn("font-display font-semibold tracking-tight", s.text)}>
          Nex<span className="text-primary">Trans</span>
        </span>
      )}
    </div>
  );
}
