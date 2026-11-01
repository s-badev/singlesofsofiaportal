import { ChevronRight } from "lucide-react";

import { systemFlow } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

export function SystemFlow({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-y-2">
      {systemFlow.map((s, i) => {
        const manual = s.sub === "Организатор" || s.sub === "Ръчно";
        return (
          <div key={s.label} className="flex items-center">
            <div
              className={cn(
                "rounded-md border px-3 py-2",
                manual ? "border-wine/30 bg-wine-soft" : "border-border bg-card",
                compact && "px-2.5 py-1.5",
              )}
            >
              <div className={cn("text-[12px] font-semibold", manual ? "text-wine" : "text-plum")}>{s.label}</div>
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.sub}</div>
            </div>
            {i < systemFlow.length - 1 && <ChevronRight className="mx-1 size-4 text-gold" strokeWidth={1.5} />}
          </div>
        );
      })}
    </div>
  );
}
