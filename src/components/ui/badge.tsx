import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
  {
    variants: {
      variant: {
        default: "border-border/60 bg-white/5 text-foreground/80",
        primary: "border-primary/30 bg-primary/15 text-primary",
        success: "border-emerald-300/25 bg-emerald-400/10 text-emerald-200",
        warning: "border-amber-300/25 bg-amber-400/10 text-amber-200",
        danger: "border-rose-300/25 bg-rose-400/10 text-rose-200",
        info: "border-sky-300/25 bg-sky-400/10 text-sky-200",
        muted: "border-white/10 bg-white/5 text-white/50",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
