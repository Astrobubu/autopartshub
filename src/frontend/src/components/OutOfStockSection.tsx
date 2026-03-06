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
    <section className="py-14 bg-muted/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-foreground flex items-center justify-center text-background flex-shrink-0">
              <Bell className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">
                Coming Soon
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Request these parts and get notified when they're back in stock
              </p>
            </div>
          </div>
          <span className="text-xs text-muted-foreground bg-card px-2.5 py-1 rounded-full border border-border hidden sm:block">
            {outOfStock.length} items
          </span>
        </div>

        {/* Out of stock grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
                className="bg-card rounded-2xl border border-border overflow-hidden flex gap-0 hover:shadow-card transition-all duration-200"
                data-ocid={`outofstock.item.${i + 1}`}
              >
                {/* Image — subtle desaturation */}
                <div className="relative w-28 flex-shrink-0 bg-muted/30">
                  <img
                    src={image}
                    alt={part.name}
                    className="w-full h-full object-cover opacity-40 grayscale"
                    loading="lazy"
                  />
                  <div className="absolute top-2 left-2">
                    <span className="text-[9px] font-bold uppercase tracking-wide text-muted-foreground bg-background/90 px-2 py-0.5 rounded-full border border-border">
                      Unavailable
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
                      className="rounded-xl text-xs font-semibold h-8 px-3 bg-foreground text-background hover:bg-foreground/90 transition-colors"
                      data-ocid={`outofstock.secondary_button.${i + 1}`}
                    >
                      <Bell className="w-3 h-3 mr-1" />
                      Notify Me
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
