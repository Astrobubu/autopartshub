import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  Clock,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Star,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { PartType } from "../backend";
import { useCart } from "../context/CartContext";
import {
  type ExtendedPart,
  MOCK_PARTS,
  getBrandTier,
  getCategoryLabel,
  getPartImage,
} from "../data/mockParts";

interface PartCardProps {
  part: ExtendedPart;
  index: number;
  isGrid?: boolean;
}

const BRAND_TIER_STYLES = {
  performance: {
    chip: "bg-amber/15 text-amber-dark border border-amber/30 font-bold",
    border: "border-l-amber",
    imageTint: "bg-amber/5",
  },
  specialty: {
    chip: "bg-amber/10 text-amber-dark border border-amber/20 font-bold",
    border: "border-l-amber/60",
    imageTint: "bg-amber/3",
  },
  oem: {
    chip: "bg-secondary text-muted-foreground border border-border font-medium",
    border: "border-l-border",
    imageTint: "",
  },
} as const;

export function PartCard({ part, index, isGrid = false }: PartCardProps) {
  const { addToCart, cartEntries } = useCart();
  const [showPairing, setShowPairing] = useState(false);

  const inCart = cartEntries.some((e) => e.part.id === part.id);
  const displayPrice =
    part.isOnSale && part.salePrice != null ? part.salePrice : part.price;
  const image = getPartImage(part.imageKey);
  const tier = getBrandTier(part.brand);
  const tierStyle = BRAND_TIER_STYLES[tier];
  const isUpgrade = part.partType === PartType.upgrade;
  const categoryLabel = getCategoryLabel(part);
  const savings =
    part.isOnSale && part.salePrice != null
      ? Math.round(((part.price - part.salePrice) / part.price) * 100)
      : 0;

  // Resolve paired parts
  const pairedParts: ExtendedPart[] =
    part.oftenBoughtWith
      ?.map((id) => MOCK_PARTS.find((p) => p.id === id))
      .filter((p): p is ExtendedPart => !!p) ?? [];

  const hasPairings = pairedParts.length > 0;

  // Bundle price = main part + all paired parts (sale price if applicable)
  const bundlePrice =
    displayPrice +
    pairedParts.reduce((sum, p) => {
      const pPrice = p.isOnSale && p.salePrice != null ? p.salePrice : p.price;
      return sum + pPrice;
    }, 0);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (part.isOutOfStock) return;
    addToCart(part);
    toast.success(`${part.name} added to cart`, {
      description: `$${displayPrice.toFixed(2)} · ${part.installTimeHours}h install`,
    });
  };

  const handleAddBundle = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(part);
    for (const p of pairedParts) addToCart(p);
    toast.success("Bundle added to cart!", {
      description: `${1 + pairedParts.length} items · $${bundlePrice.toFixed(2)} total`,
    });
  };

  const handleAddPaired = (pairedPart: ExtendedPart, e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(pairedPart);
    const pPrice =
      pairedPart.isOnSale && pairedPart.salePrice != null
        ? pairedPart.salePrice
        : pairedPart.price;
    toast.success(`${pairedPart.name} added to cart`, {
      description: `$${pPrice.toFixed(2)}`,
    });
  };

  const handleCardClick = () => {
    if (hasPairings) {
      setShowPairing((prev) => !prev);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.25) }}
      className={isGrid ? "w-full" : "flex-shrink-0 w-[280px]"}
      data-ocid={`part.item.${index + 1}`}
    >
      <div
        className={`bg-card rounded-2xl border border-border shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden group h-full flex flex-col border-l-[3px] ${tierStyle.border} ${hasPairings ? "cursor-pointer" : ""}`}
        onClick={handleCardClick}
        onKeyDown={
          hasPairings
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") handleCardClick();
              }
            : undefined
        }
        role={hasPairings ? "button" : undefined}
        tabIndex={hasPairings ? 0 : undefined}
      >
        {/* ── Image ── */}
        <div className="relative h-44 overflow-hidden bg-muted/30">
          <img
            src={image}
            alt={part.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
          {/* Out of stock overlay */}
          {part.isOutOfStock && (
            <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
              <span className="bg-foreground text-background text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wide">
                Out of Stock
              </span>
            </div>
          )}
          {/* Subtle tint for upgrades */}
          {isUpgrade && !part.isOutOfStock && (
            <div
              className={`absolute inset-0 ${tierStyle.imageTint} pointer-events-none`}
            />
          )}
          {/* Status badges top-left */}
          <div className="absolute top-2 left-2 flex flex-wrap gap-1.5">
            {part.isNewArrival && !part.isOutOfStock && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-foreground text-background uppercase tracking-wide">
                <Sparkles className="w-2.5 h-2.5" />
                New
              </span>
            )}
            {part.isOnSale && savings > 0 && !part.isOutOfStock && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber text-white uppercase tracking-wide shadow-amber">
                -{savings}%
              </span>
            )}
          </div>
          {/* Upgrade/OEM badge top-right */}
          {!part.isOutOfStock && (
            <div className="absolute top-2 right-2">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
                  isUpgrade
                    ? "bg-amber/20 text-amber-dark border border-amber/30"
                    : "bg-white/80 text-muted-foreground border border-border"
                }`}
              >
                {isUpgrade ? "Upgrade" : "OEM"}
              </span>
            </div>
          )}
        </div>

        {/* ── Content ── */}
        <div className="p-4 flex flex-col flex-1 gap-2.5">
          {/* Brand + Part Number row */}
          <div className="flex items-center justify-between gap-2">
            {part.brand && (
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] leading-4 ${tierStyle.chip}`}
              >
                {part.brand}
              </span>
            )}
            {part.partNumber && (
              <span className="font-mono text-[10px] text-muted-foreground/70 truncate ml-auto">
                {part.partNumber}
              </span>
            )}
          </div>

          {/* Category + Part Name */}
          <div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-0.5">
              {categoryLabel}
            </p>
            <h3 className="font-display font-semibold text-sm text-foreground leading-snug line-clamp-2">
              {part.name}
            </h3>
          </div>

          {/* Specs chips */}
          {part.specs && part.specs.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {part.specs.slice(0, 3).map((spec) => (
                <span
                  key={spec}
                  className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-secondary text-muted-foreground border border-border/60"
                >
                  {spec}
                </span>
              ))}
            </div>
          )}

          {/* Description */}
          <p className="text-[11px] text-muted-foreground line-clamp-1 leading-relaxed">
            {part.description}
          </p>

          {/* Rating */}
          {part.rating != null && (
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-2.5 h-2.5 ${
                      star <= Math.round(part.rating!)
                        ? "fill-amber text-amber"
                        : "fill-muted text-muted-foreground/30"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] font-semibold text-foreground/80">
                {part.rating.toFixed(1)}
              </span>
              {part.reviewCount != null && (
                <span className="text-[10px] text-muted-foreground">
                  ({part.reviewCount.toLocaleString()})
                </span>
              )}
            </div>
          )}

          {/* Spacer */}
          <div className="flex-1" />

          {/* Price row */}
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-bold text-foreground">
              {part.isOutOfStock ? (
                <span className="text-muted-foreground">
                  From ${part.price.toFixed(2)}
                </span>
              ) : (
                `$${displayPrice.toFixed(2)}`
              )}
            </span>
            {part.isOnSale && part.salePrice != null && !part.isOutOfStock && (
              <span className="text-sm text-muted-foreground line-through">
                ${part.price.toFixed(2)}
              </span>
            )}
          </div>

          {/* Install + Labor row */}
          {!part.isOutOfStock && (
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {part.installTimeHours}h install
              </span>
              {part.laborCostEstimate > 0 && (
                <span className="flex items-center gap-1">
                  <Wrench className="w-3 h-3" />
                  ~${part.laborCostEstimate} labor
                </span>
              )}
            </div>
          )}

          {/* Add to Cart / Request button */}
          {part.isOutOfStock ? (
            <Button
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                toast.success("Request submitted!", {
                  description: "We'll notify you when this becomes available.",
                });
              }}
              className="w-full rounded-xl text-xs font-semibold h-9 transition-all mt-1 bg-transparent border border-amber text-amber hover:bg-amber/10"
              data-ocid={`part.secondary_button.${index + 1}`}
            >
              Request This Part
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleAddToCart}
              className={`w-full rounded-xl text-xs font-semibold h-9 transition-all mt-1 ${
                inCart
                  ? "bg-secondary text-foreground hover:bg-secondary/80 border border-border"
                  : isUpgrade
                    ? "bg-amber text-white hover:bg-amber-dark shadow-amber/30"
                    : "bg-foreground text-background hover:bg-foreground/90"
              }`}
              data-ocid={`part.add_button.${index + 1}`}
            >
              <ShoppingCart className="w-3.5 h-3.5 mr-1.5" />
              {inCart ? "In Cart" : "Add to Cart"}
            </Button>
          )}

          {/* Often Bought Together hint */}
          {hasPairings && !part.isOutOfStock && (
            <button
              type="button"
              onClick={handleCardClick}
              className="flex items-center justify-between w-full text-[10px] text-amber font-semibold pt-1 border-t border-border/50 mt-1 hover:text-amber-dark transition-colors"
              data-ocid={`part.toggle.${index + 1}`}
            >
              <span className="flex items-center gap-1">
                <ShoppingBag className="w-3 h-3" />
                Often Bought Together
              </span>
              <ChevronDown
                className={`w-3 h-3 transition-transform duration-200 ${showPairing ? "rotate-180" : ""}`}
              />
            </button>
          )}
        </div>

        {/* ── Often Bought Together Panel ── */}
        <AnimatePresence>
          {showPairing && hasPairings && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="bg-amber/5 border-t border-amber/20 px-4 pb-4 pt-3">
                <p className="text-[10px] font-semibold text-amber uppercase tracking-wider mb-2.5 flex items-center gap-1">
                  <ShoppingBag className="w-3 h-3" />
                  Often Bought Together
                </p>

                {/* Paired items */}
                <div className="space-y-2 mb-3">
                  {pairedParts.map((pairedPart) => {
                    const pPrice =
                      pairedPart.isOnSale && pairedPart.salePrice != null
                        ? pairedPart.salePrice
                        : pairedPart.price;
                    const pInCart = cartEntries.some(
                      (e) => e.part.id === pairedPart.id,
                    );
                    return (
                      <div
                        key={pairedPart.id}
                        className="flex items-center gap-2.5"
                      >
                        <img
                          src={getPartImage(pairedPart.imageKey)}
                          alt={pairedPart.name}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-border"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] font-semibold text-foreground leading-tight line-clamp-2">
                            {pairedPart.name}
                          </p>
                          <p className="text-[10px] text-amber font-bold mt-0.5">
                            ${pPrice.toFixed(2)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleAddPaired(pairedPart, e)}
                          className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold transition-colors ${
                            pInCart
                              ? "bg-secondary border border-border text-muted-foreground"
                              : "bg-amber/20 hover:bg-amber/30 text-amber-dark border border-amber/30"
                          }`}
                          title={
                            pInCart
                              ? "Already in cart"
                              : `Add ${pairedPart.name}`
                          }
                          data-ocid={`part.secondary_button.${index + 1}`}
                        >
                          {pInCart ? "✓" : <Plus className="w-3 h-3" />}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Bundle summary */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-amber/20">
                  <div>
                    <p className="text-[10px] text-muted-foreground">
                      Bundle price
                    </p>
                    <p className="font-display text-sm font-bold text-foreground">
                      ${bundlePrice.toFixed(2)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={handleAddBundle}
                    className="rounded-xl text-[11px] font-bold h-8 px-3 bg-amber text-white hover:bg-amber-dark shadow-amber/30 flex-shrink-0"
                    data-ocid={`part.primary_button.${index + 1}`}
                  >
                    <ShoppingBag className="w-3 h-3 mr-1" />
                    Add Bundle
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
