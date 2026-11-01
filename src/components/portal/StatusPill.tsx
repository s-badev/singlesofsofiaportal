import { cva, type VariantProps } from "class-variance-authority";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export const pillVariants = cva(
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-semibold leading-5",
  {
    variants: {
      tone: {
        success: "border-success/25 bg-success-soft text-success",
        warning: "border-warning/30 bg-warning-soft text-warning",
        wine: "border-wine/25 bg-wine-soft text-wine",
        gold: "border-gold/35 bg-gold-soft text-plum",
        info: "border-info/20 bg-info-soft text-info",
        neutral: "border-border bg-neutral-soft text-muted-foreground",
        danger: "border-destructive/25 bg-wine-soft text-destructive",
        onDark: "border-plum-foreground/25 bg-plum/40 text-plum-foreground backdrop-blur-sm",
      },
    },
    defaultVariants: { tone: "neutral" },
  },
);

const dotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    tone: {
      success: "bg-success",
      warning: "bg-warning",
      wine: "bg-wine",
      gold: "bg-gold",
      info: "bg-info",
      neutral: "bg-muted-foreground/60",
      danger: "bg-destructive",
      onDark: "bg-gold",
    },
  },
  defaultVariants: { tone: "neutral" },
});

export function StatusPill({
  tone,
  children,
  dot = true,
  className,
}: VariantProps<typeof pillVariants> & { children: ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn(pillVariants({ tone }), className)}>
      {dot && <span className={dotVariants({ tone })} />}
      {children}
    </span>
  );
}
