import {
  ArrowUpRight,
  CheckCircle2,
  CircuitBoard,
  Cpu,
  Disc3,
  Fan,
  Flame,
  Fuel,
  Gauge,
  Gem,
  Lightbulb,
  Package,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Sparkles,
  SunDim,
  Tag,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { type CarProfile, Category, PartType } from "../backend";
import { type ExtendedPart, MOCK_PARTS } from "../data/mockParts";
import { PartCard as WheelsPartCard } from "./PartCard";
import { PartsSection } from "./PartsSection";

interface DashboardProps {
  carProfile: CarProfile;
}

type FilterCategory =
  | "all"
  | Category
  | "electronics"
  | "fuelSystem"
  | "transmission"
  | "cooling"
  | "ignition"
  | "accessories";

const CATEGORY_FILTERS: { label: string; value: FilterCategory }[] = [
  { label: "All Parts", value: "all" },
  { label: "Engine", value: Category.engine },
  { label: "Brakes", value: Category.brakes },
  { label: "Suspension", value: Category.suspension },
  { label: "Wheels & Tyres", value: Category.wheels },
  { label: "Exhaust", value: Category.exhaust },
  { label: "Lighting", value: Category.lighting },
  { label: "Bumper", value: Category.bumper },
  { label: "Interior", value: Category.interior },
  { label: "ECU & Electronics", value: "electronics" },
  { label: "Fuel System", value: "fuelSystem" },
  { label: "Transmission", value: "transmission" },
  { label: "Cooling", value: "cooling" },
  { label: "Ignition", value: "ignition" },
  { label: "Accessories", value: "accessories" },
];

const EXTENDED_CATEGORY_LABELS: Record<string, string> = {
  electronics: "Electronics",
  fuelSystem: "Fuel System",
  transmission: "Transmission",
  cooling: "Cooling",
  ignition: "Ignition",
  accessories: "Accessories",
};

// Curated static picks
const SUGGESTIONS_IDS = [
  "p3",
  "p5",
  "p15",
  "p8",
  "p13",
  "p18",
  "p21",
  "p30",
  "p43",
];

function filterParts(
  parts: ExtendedPart[],
  activeCategory: FilterCategory,
): ExtendedPart[] {
  if (activeCategory === "all") return parts;
  // Check extended category labels
  const extLabel = EXTENDED_CATEGORY_LABELS[activeCategory];
  if (extLabel) {
    return parts.filter((p) => p.categoryLabel === extLabel);
  }
  return parts.filter((p) => p.category === activeCategory);
}

const CATEGORY_ICONS: Record<string, import("react").ReactNode> = {
  [Category.engine]: <Gauge className="w-4.5 h-4.5" />,
  [Category.brakes]: <Disc3 className="w-4.5 h-4.5" />,
  [Category.suspension]: <Settings2 className="w-4.5 h-4.5" />,
  [Category.wheels]: <Disc3 className="w-4.5 h-4.5" />,
  [Category.exhaust]: <Flame className="w-4.5 h-4.5" />,
  [Category.lighting]: <SunDim className="w-4.5 h-4.5" />,
  [Category.bumper]: <ShieldCheck className="w-4.5 h-4.5" />,
  [Category.interior]: <Gem className="w-4.5 h-4.5" />,
  electronics: <CircuitBoard className="w-4.5 h-4.5" />,
  fuelSystem: <Fuel className="w-4.5 h-4.5" />,
  transmission: <Settings2 className="w-4.5 h-4.5" />,
  cooling: <Fan className="w-4.5 h-4.5" />,
  ignition: <Zap className="w-4.5 h-4.5" />,
  accessories: <Sparkles className="w-4.5 h-4.5" />,
};

// Mock additional car details
const CAR_DETAILS = {
  transmission: "5-Speed Automatic",
  drivetrain: "4WD",
  fuel: "Petrol",
  seating: "7 Seats",
};

export function Dashboard({ carProfile }: DashboardProps) {
  const [activeCategory, setActiveCategory] = useState<FilterCategory>("all");

  const allParts = MOCK_PARTS.filter((p) => !p.isOutOfStock);

  const filtered = (parts: ExtendedPart[]) =>
    filterParts(parts, activeCategory);

  const newArrivals = filtered(allParts.filter((p) => p.isNewArrival));
  const onSale = filtered(allParts.filter((p) => p.isOnSale));
  const replacements = filtered(
    allParts.filter((p) => p.partType === PartType.replacement),
  );
  const upgrades = filtered(
    allParts.filter((p) => p.partType === PartType.upgrade),
  );
  const suggestions = filtered(
    allParts.filter((p) => SUGGESTIONS_IDS.includes(p.id)),
  );

  // Wheels section
  const wheelsUpgrades = MOCK_PARTS.filter(
    (p) =>
      p.category === Category.wheels &&
      p.partType === PartType.upgrade &&
      !p.isOutOfStock,
  );
  const wheelsReplacement = MOCK_PARTS.filter(
    (p) =>
      p.category === Category.wheels &&
      p.partType === PartType.replacement &&
      !p.isOutOfStock,
  );

  const totalOnSale = allParts.filter((p) => p.isOnSale).length;
  const totalCategories = new Set([
    ...allParts.map((p) => p.category),
    ...allParts.filter((p) => p.categoryLabel).map((p) => p.categoryLabel!),
  ]).size;

  const colorMap: Record<string, string> = {
    "Silver Metallic": "#C0C0C0",
    "White Pearl": "#F5F0E8",
    "Midnight Black": "#1a1a1a",
    "Phantom Red": "#8B0000",
  };
  const colorHex = colorMap[carProfile.color] ?? "#C0C0C0";

  const isEmpty =
    newArrivals.length === 0 &&
    onSale.length === 0 &&
    replacements.length === 0 &&
    upgrades.length === 0;

  return (
    <div className="min-h-screen bg-background">
      {/* ── Car Profile Bar ── */}
      <div className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-start gap-5 flex-wrap"
          >
            {/* Enlarged Car Image */}
            <div className="w-48 h-32 rounded-2xl overflow-hidden border border-border flex-shrink-0 bg-muted/30 shadow-card hidden sm:block">
              <img
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=400&h=270&fit=crop&auto=format"
                alt={`${carProfile.year.toString()} ${carProfile.make} ${carProfile.model}`}
                className="w-full h-full object-cover object-center"
              />
            </div>
            {/* Mobile-only small image */}
            <div className="w-20 h-14 rounded-xl overflow-hidden border border-border flex-shrink-0 bg-muted/30 block sm:hidden">
              <img
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=200&h=140&fit=crop&auto=format"
                alt={`${carProfile.year.toString()} ${carProfile.make} ${carProfile.model}`}
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="flex-1 min-w-0">
              {/* Title row */}
              <div className="flex items-center gap-2 flex-wrap mb-1.5">
                <h2 className="font-display font-bold text-foreground text-lg">
                  {carProfile.year.toString()} {carProfile.make}{" "}
                  {carProfile.model}
                </h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-medium border border-border">
                  {carProfile.trim}
                </span>
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                  <CheckCircle2 className="w-3 h-3" />
                  VIN Verified
                </span>
              </div>

              {/* Color + Engine row */}
              <div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap mb-2">
                <span className="flex items-center gap-1.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-border inline-block flex-shrink-0"
                    style={{ background: colorHex }}
                  />
                  {carProfile.color}
                </span>
                <span>·</span>
                <span className="font-semibold text-foreground/80">
                  {carProfile.engine}
                </span>
                <span>·</span>
                <span className="font-mono text-foreground/50">
                  VIN: {carProfile.vin}
                </span>
              </div>

              {/* Car detail pills */}
              <div className="flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground font-medium">
                  <Settings2 className="w-2.5 h-2.5" />
                  {CAR_DETAILS.transmission}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground font-medium">
                  <Zap className="w-2.5 h-2.5" />
                  {CAR_DETAILS.drivetrain}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground font-medium">
                  <Fuel className="w-2.5 h-2.5" />
                  {CAR_DETAILS.fuel}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-secondary border border-border text-muted-foreground font-medium">
                  <Users className="w-2.5 h-2.5" />
                  {CAR_DETAILS.seating}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ── Branded Catalog Banner ── */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
          className="mb-6 rounded-2xl border border-border bg-card px-5 py-4 flex items-center justify-between flex-wrap gap-4 shadow-card"
        >
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              Your Fortuner Parts Catalog
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {allParts.length}+ compatible parts · VIN verified · Includes
              install time &amp; labor
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs bg-secondary border border-border rounded-xl px-3 py-1.5">
              <Package className="w-3.5 h-3.5 text-foreground/50" />
              <span className="font-semibold text-foreground">
                {allParts.length}
              </span>
              <span className="text-muted-foreground">Parts</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs bg-secondary border border-border rounded-xl px-3 py-1.5">
              <Cpu className="w-3.5 h-3.5 text-foreground/50" />
              <span className="font-semibold text-foreground">
                {totalCategories}
              </span>
              <span className="text-muted-foreground">Categories</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs bg-red-50 border border-red-100 rounded-xl px-3 py-1.5">
              <Tag className="w-3.5 h-3.5 text-red-500" />
              <span className="font-semibold text-red-600">{totalOnSale}</span>
              <span className="text-red-500/80">On Sale</span>
            </div>
          </div>
        </motion.div>

        {/* ── Browse by Category Grid ── */}
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.15 }}
          className="mb-8"
        >
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7 gap-2">
            <button
              type="button"
              onClick={() => setActiveCategory("all")}
              className={`flex flex-col items-center gap-1.5 px-2 py-3 rounded-xl border text-center transition-all duration-200 text-xs font-semibold ${
                activeCategory === "all"
                  ? "bg-foreground text-background border-foreground shadow-soft"
                  : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-foreground/20 hover:shadow-card"
              }`}
              data-ocid="dashboard.category_filter.tab"
            >
              <Package className="w-4.5 h-4.5" />
              <span className="leading-tight">All Parts</span>
              <span
                className={`text-[10px] font-normal ${activeCategory === "all" ? "opacity-70" : "text-muted-foreground"}`}
              >
                {allParts.length}
              </span>
            </button>
            {CATEGORY_FILTERS.filter((f) => f.value !== "all").map((cat) => {
              const count =
                cat.value in EXTENDED_CATEGORY_LABELS
                  ? allParts.filter(
                      (p) =>
                        p.categoryLabel === EXTENDED_CATEGORY_LABELS[cat.value],
                    ).length
                  : allParts.filter((p) => p.category === cat.value).length;

              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setActiveCategory(cat.value)}
                  className={`flex flex-col items-center gap-1.5 px-2 py-3 rounded-xl border text-center transition-all duration-200 text-xs font-semibold ${
                    activeCategory === cat.value
                      ? "bg-foreground text-background border-foreground shadow-soft"
                      : "bg-card border-border text-muted-foreground hover:text-foreground hover:border-foreground/20 hover:shadow-card"
                  }`}
                  data-ocid="dashboard.category_filter.tab"
                >
                  {CATEGORY_ICONS[cat.value] ?? (
                    <Wrench className="w-4.5 h-4.5" />
                  )}
                  <span className="leading-tight">{cat.label}</span>
                  <span
                    className={`text-[10px] font-normal ${activeCategory === cat.value ? "opacity-70" : "text-muted-foreground"}`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* ── Sections ── */}
        <div className="space-y-14">
          <PartsSection
            title="New Arrivals"
            subtitle="Just landed — fresh stock for your Fortuner"
            icon={<Sparkles className="w-4 h-4" />}
            parts={newArrivals}
            globalIndex={0}
            layout="scroll"
          />

          <PartsSection
            title="On Sale"
            subtitle="Limited-time deals — save on top picks"
            icon={<Tag className="w-4 h-4" />}
            parts={onSale}
            globalIndex={100}
            layout="scroll"
          />

          <PartsSection
            title="Replacement Parts"
            subtitle="OEM-quality replacements to restore factory performance"
            icon={<RefreshCw className="w-4 h-4" />}
            parts={replacements}
            globalIndex={200}
            layout="grid"
          />

          <PartsSection
            title="Upgrades"
            subtitle="Performance and appearance upgrades for your Fortuner"
            icon={<ArrowUpRight className="w-4 h-4" />}
            parts={upgrades}
            globalIndex={300}
            layout="grid"
          />

          {/* ── Wheels & Tyres Section ── */}
          {(wheelsUpgrades.length > 0 || wheelsReplacement.length > 0) && (
            <section className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-foreground flex items-center justify-center text-background flex-shrink-0">
                  <Settings2 className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-foreground">
                    Wheels &amp; Tyres
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Rims, alloys, and tyres — with suggested combos
                  </p>
                </div>
              </div>

              {wheelsUpgrades.length > 0 && (
                <div>
                  <h3 className="font-display text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                    Rims &amp; Alloys
                    <span className="text-xs font-normal text-muted-foreground">
                      — click a wheel to see tyre pairings
                    </span>
                  </h3>
                  <div className="section-scroll pb-3">
                    {wheelsUpgrades.map((part, i) => (
                      <div key={part.id} className="flex-shrink-0 w-[280px]">
                        {/* Import PartCard inline */}
                        <WheelsPartCard part={part} index={600 + i} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {wheelsReplacement.length > 0 && (
                <div>
                  <h3 className="font-display text-sm font-semibold text-foreground mb-3">
                    Tyres &amp; Rubber
                  </h3>
                  <div className="section-scroll pb-3">
                    {wheelsReplacement.map((part, i) => (
                      <div key={part.id} className="flex-shrink-0 w-[280px]">
                        <WheelsPartCard part={part} index={700 + i} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          <PartsSection
            title="Suggestions for Your Fortuner"
            subtitle="Curated picks recommended for the 2006 Toyota Fortuner"
            icon={<Lightbulb className="w-4 h-4" />}
            parts={suggestions}
            globalIndex={500}
            layout="scroll"
          />

          {isEmpty && (
            <div
              className="flex flex-col items-center justify-center py-24 text-center"
              data-ocid="dashboard.empty_state"
            >
              <Package className="w-12 h-12 text-muted-foreground/40 mb-4" />
              <h3 className="font-display text-lg font-semibold text-foreground mb-2">
                No parts found
              </h3>
              <p className="text-sm text-muted-foreground">
                No parts match the selected category. Try a different filter.
              </p>
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <footer className="mt-16 pt-8 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()}.{" "}
            <span className="text-foreground font-medium">AutoPartsHub</span> —
            Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-amber hover:underline font-medium"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
