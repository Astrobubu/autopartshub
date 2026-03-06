import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { MOCK_PARTS, getCategoryLabel, getPartImage } from "../data/mockParts";

export function OutOfStockSection() {
  const outOfStock = MOCK_PARTS.filter((p) => p.isOutOfStock === true);

  if (outOfStock.length === 0) return null;

  const handleRequest = (partName: string) => {
    toast.success("Request submitted!", {
      description: `We'll notify you when "${partName}" becomes available.`,
    });
  };

  return (
    <section className="py-14 bg-secondary/40 border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl bg-secondary border border-border flex items-center justify-center text-muted-foreground flex-shrink-0">
            <Bell className="w-4.5 h-4.5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              Out of Stock — Request Parts
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Can't find what you need? Request it and we'll source it for you.
            </p>
          </div>
          <div className="ml-auto flex-shrink-0 hidden sm:block">
            <span className="text-xs text-muted-foreground bg-card px-2.5 py-1 rounded-full border border-border">
              {outOfStock.length} items
            </span>
          </div>
        </div>

        {/* Out of stock grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {outOfStock.map((part, i) => {
            const image = getPartImage(part.imageKey);
            const label = getCategoryLabel(part);

            return (
              <motion.div
                key={part.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="bg-card rounded-2xl border border-border shadow-card overflow-hidden flex gap-0"
                data-ocid={`outofstock.item.${i + 1}`}
              >
                {/* Image with overlay */}
                <div className="relative w-28 flex-shrink-0">
                  <img
                    src={image}
                    alt={part.name}
                    className="w-full h-full object-cover opacity-50 grayscale"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-white/30" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="rotate-[-35deg] text-[9px] font-bold uppercase tracking-widest text-muted-foreground bg-white/80 px-2 py-0.5 rounded-full border border-border">
                      Out of Stock
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-3.5 flex flex-col flex-1 gap-1.5">
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                    {label}
                  </p>
                  <h3 className="font-display font-semibold text-sm text-foreground leading-snug line-clamp-2">
                    {part.name}
                  </h3>
                  {part.specs && part.specs.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-0.5">
                      {part.specs.slice(0, 2).map((spec) => (
                        <span
                          key={spec}
                          className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-secondary text-muted-foreground border border-border/60"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex-1" />

                  <div className="flex items-center justify-between mt-1">
                    <div>
                      <p className="text-[10px] text-muted-foreground">From</p>
                      <p className="font-display text-base font-bold text-foreground/60">
                        ${part.price.toFixed(2)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleRequest(part.name)}
                      className="rounded-xl text-xs font-semibold h-8 px-3 bg-transparent border border-amber text-amber hover:bg-amber/10 transition-colors"
                      data-ocid={`outofstock.secondary_button.${i + 1}`}
                    >
                      <Bell className="w-3 h-3 mr-1" />
                      Request
                    </Button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
