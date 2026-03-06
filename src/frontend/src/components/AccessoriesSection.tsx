import { Sparkles } from "lucide-react";
import { MOCK_PARTS } from "../data/mockParts";
import { PartCard } from "./PartCard";

export function AccessoriesSection() {
  const accessories = MOCK_PARTS.filter(
    (p) => p.categoryLabel === "Accessories" && !p.isOutOfStock,
  );

  if (accessories.length === 0) return null;

  return (
    <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Section header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-foreground flex items-center justify-center text-background flex-shrink-0">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              Shop Accessories
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Upgrades for any car — no VIN required
            </p>
          </div>
        </div>
        <span className="text-xs text-muted-foreground bg-secondary px-2.5 py-1 rounded-full border border-border hidden sm:block">
          {accessories.length} items
        </span>
      </div>

      {/* Accessories grid — horizontal scroll on mobile, 3-col grid on desktop */}
      <div className="section-scroll pb-3 sm:hidden">
        {accessories.map((part, i) => (
          <PartCard key={part.id} part={part} index={800 + i} />
        ))}
      </div>

      <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {accessories.map((part, i) => (
          <PartCard key={part.id} part={part} index={800 + i} isGrid />
        ))}
      </div>
    </section>
  );
}
