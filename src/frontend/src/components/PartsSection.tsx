import type { ReactNode } from "react";
import type { ExtendedPart } from "../data/mockParts";
import { PartCard } from "./PartCard";

interface PartsSectionProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  parts: ExtendedPart[];
  globalIndex?: number;
  layout?: "scroll" | "grid";
}

export function PartsSection({
  title,
  subtitle,
  icon,
  parts,
  globalIndex = 0,
  layout = "scroll",
}: PartsSectionProps) {
  if (parts.length === 0) return null;

  return (
    <section className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="w-8 h-8 rounded-xl bg-foreground flex items-center justify-center text-background flex-shrink-0">
              {icon}
            </div>
          )}
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <span className="text-xs text-muted-foreground bg-secondary px-2.5 py-1 rounded-full border border-border">
          {parts.length} items
        </span>
      </div>

      {layout === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {parts.map((part, i) => (
            <PartCard
              key={part.id}
              part={part}
              index={globalIndex + i}
              isGrid
            />
          ))}
        </div>
      ) : (
        <div className="section-scroll pb-3">
          {parts.map((part, i) => (
            <PartCard key={part.id} part={part} index={globalIndex + i} />
          ))}
        </div>
      )}
    </section>
  );
}
