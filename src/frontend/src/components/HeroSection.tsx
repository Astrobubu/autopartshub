import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  ArrowUpRight,
  Car,
  Loader2,
  Package,
  RefreshCw,
  Search,
  Star,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import type { CarProfile } from "../backend";
import { MOCK_PARTS, getCategoryLabel, getPartImage } from "../data/mockParts";
import { MOCK_CAR_PROFILE } from "../data/mockParts";
import { useActor } from "../hooks/useActor";
import { AccessoriesSection } from "./AccessoriesSection";
import { OutOfStockSection } from "./OutOfStockSection";
import { PartCard } from "./PartCard";
import { ServiceSpotlight } from "./ServiceSpotlight";

interface HeroSectionProps {
  onCarFound: (profile: CarProfile) => void;
}

// Popular parts = top-rated, in stock, non-accessories
const POPULAR_PARTS = MOCK_PARTS.filter(
  (p) =>
    !p.isOutOfStock &&
    p.categoryLabel !== "Accessories" &&
    (p.rating ?? 0) >= 4.7,
).slice(0, 8);

export function HeroSection({ onCarFound }: HeroSectionProps) {
  const [carName, setCarName] = useState("");
  const [vin, setVin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const searchResultsRef = useRef<HTMLDivElement>(null);
  const { actor } = useActor();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vin.trim()) {
      setError("Please enter your VIN number.");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      if (actor) {
        try {
          const profile = await actor.getCarProfile(vin.trim());
          onCarFound(profile);
          return;
        } catch {
          // Fall back to mock
        }
      }
      await new Promise((r) => setTimeout(r, 1000));
      onCarFound(MOCK_CAR_PROFILE);
    } catch {
      setError("Unable to look up VIN. Please check the number and try again.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => {
    setCarName("Toyota Fortuner");
    setVin("JTEBU14R060012345");
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    if (e.target.value.trim()) {
      setTimeout(() => {
        searchResultsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
  };

  const searchResults =
    searchQuery.trim().length > 1
      ? MOCK_PARTS.filter(
          (p) =>
            !p.isOutOfStock &&
            (p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              (p.brand ?? "")
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
              getCategoryLabel(p)
                .toLowerCase()
                .includes(searchQuery.toLowerCase()) ||
              (p.description ?? "")
                .toLowerCase()
                .includes(searchQuery.toLowerCase())),
        ).slice(0, 8)
      : [];

  return (
    <div className="bg-background">
      {/* ────────────────────────────────────────────────────────────────
          COMPACT HERO BANNER (~50vh)
      ──────────────────────────────────────────────────────────────── */}
      <div className="relative min-h-[50vh] flex flex-col overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src="/assets/generated/hero-car.dim_1200x600.jpg"
            alt="Toyota Fortuner"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-white/96 via-white/88 to-white/50" />
          <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative flex-1 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-10 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              {/* LEFT: tagline + VIN form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
              >
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber/10 border border-amber/20 mb-4">
                  <Car className="w-3 h-3 text-amber" />
                  <span className="text-[11px] font-semibold text-amber tracking-wide uppercase">
                    Personalized Parts Experience
                  </span>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-bold text-foreground leading-[1.1] mb-3">
                  Find the Perfect Parts
                  <br />
                  <span className="relative">
                    <span className="relative z-10">for Your Car</span>
                    <span
                      className="absolute bottom-1 left-0 right-0 h-2.5 rounded-full opacity-20"
                      style={{ background: "oklch(var(--amber))" }}
                    />
                  </span>
                </h1>

                <p className="text-sm text-muted-foreground mb-6 leading-relaxed max-w-sm">
                  Enter your VIN to get a fully personalized parts catalog —
                  replacements, upgrades, and deals tailored to your exact
                  vehicle.
                </p>

                {/* VIN Form */}
                <form
                  onSubmit={handleSubmit}
                  className="glass-card rounded-2xl p-4 shadow-card space-y-3"
                >
                  <div className="flex gap-2.5">
                    <div className="flex-1 space-y-1">
                      <Label
                        htmlFor="car-name"
                        className="text-[11px] font-medium text-foreground"
                      >
                        Car Make
                      </Label>
                      <Input
                        id="car-name"
                        placeholder="e.g. Toyota Fortuner"
                        value={carName}
                        onChange={(e) => setCarName(e.target.value)}
                        className="rounded-xl border-border bg-background/70 focus-visible:ring-amber/40 h-10 text-sm"
                        data-ocid="hero.make_input"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <Label
                        htmlFor="vin"
                        className="text-[11px] font-medium text-foreground"
                      >
                        VIN Number
                      </Label>
                      <Input
                        id="vin"
                        placeholder="e.g. JTEBU14R060012345"
                        value={vin}
                        onChange={(e) => setVin(e.target.value.toUpperCase())}
                        className="rounded-xl border-border bg-background/70 focus-visible:ring-amber/40 h-10 text-sm font-mono tracking-wider"
                        data-ocid="hero.vin_input"
                      />
                    </div>
                  </div>

                  {error && (
                    <div
                      className="flex items-start gap-2 text-xs text-destructive bg-destructive/5 rounded-xl px-3 py-2 border border-destructive/20"
                      data-ocid="hero.error_state"
                    >
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <div className="flex gap-2 items-center">
                    <Button
                      type="submit"
                      disabled={loading}
                      className="flex-1 h-10 rounded-xl font-semibold text-sm bg-foreground text-background hover:bg-foreground/90 transition-all shadow-soft"
                      data-ocid="hero.submit_button"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                          Looking up...
                        </>
                      ) : (
                        <>
                          <Search className="w-3.5 h-3.5 mr-1.5" />
                          Find My Parts
                        </>
                      )}
                    </Button>
                    <button
                      type="button"
                      onClick={fillDemo}
                      className="text-xs text-muted-foreground hover:text-amber transition-colors whitespace-nowrap"
                    >
                      Try demo →
                    </button>
                  </div>
                </form>
              </motion.div>

              {/* RIGHT: Direct search */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.55, delay: 0.15, ease: "easeOut" }}
                className="hidden lg:block"
              >
                <div className="glass-card rounded-2xl p-5 shadow-card">
                  <h2 className="font-display text-base font-bold text-foreground mb-1">
                    Or search directly
                  </h2>
                  <p className="text-xs text-muted-foreground mb-3">
                    Browse any part, accessory or service without entering your
                    VIN
                  </p>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      placeholder="Search parts, accessories, fitments..."
                      value={searchQuery}
                      onChange={handleSearch}
                      className="pl-9 rounded-xl border-border bg-background/80 focus-visible:ring-amber/40 h-11"
                      data-ocid="hero.search_input"
                    />
                  </div>
                  {searchQuery.trim().length > 1 && (
                    <p className="text-[11px] text-muted-foreground mt-2">
                      {searchResults.length > 0
                        ? `${searchResults.length} result${searchResults.length !== 1 ? "s" : ""} — see below ↓`
                        : "No parts found for your search"}
                    </p>
                  )}

                  {/* Quick stat pills */}
                  <div className="flex gap-2 flex-wrap mt-4">
                    {[
                      {
                        icon: Package,
                        label: `${MOCK_PARTS.filter((p) => !p.isOutOfStock).length} parts in stock`,
                      },
                      { icon: Star, label: "Top-rated brands" },
                      { icon: Zap, label: "Fast shipping" },
                    ].map((item) => (
                      <span
                        key={item.label}
                        className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground bg-secondary border border-border rounded-full px-2.5 py-1"
                      >
                        <item.icon className="w-2.5 h-2.5" />
                        {item.label}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Mobile search — shows below form on small screens */}
            <motion.div
              className="mt-4 lg:hidden"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                <Input
                  placeholder="Search parts, accessories..."
                  value={searchQuery}
                  onChange={handleSearch}
                  className="pl-9 rounded-xl border-border bg-background/80 focus-visible:ring-amber/40 h-11"
                  data-ocid="hero.search_input"
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Stats bar */}
        <div className="relative bg-foreground text-background">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Parts Available", value: "10,000+" },
                { label: "Car Models Supported", value: "500+" },
                { label: "Happy Customers", value: "25,000+" },
                { label: "Certified Technicians", value: "200+" },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.25 + i * 0.07 }}
                  className="text-center sm:text-left"
                >
                  <p className="font-display text-xl sm:text-2xl font-bold text-background">
                    {stat.value}
                  </p>
                  <p className="text-[11px] text-background/60 mt-0.5">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────────────
          SEARCH RESULTS (inline, below hero)
      ──────────────────────────────────────────────────────────────── */}
      {searchQuery.trim().length > 1 && (
        <div
          ref={searchResultsRef}
          className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <h2 className="font-display text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            <Search className="w-4 h-4 text-amber" />
            Search results for "{searchQuery}"
            <span className="text-sm font-normal text-muted-foreground ml-1">
              ({searchResults.length} found)
            </span>
          </h2>
          {searchResults.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {searchResults.map((part, i) => (
                <PartCard key={part.id} part={part} index={900 + i} isGrid />
              ))}
            </div>
          ) : (
            <div
              className="py-16 text-center text-muted-foreground"
              data-ocid="search.empty_state"
            >
              <Package className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No parts found for your search.</p>
              <p className="text-xs mt-1">
                Try a different keyword or browse the sections below.
              </p>
            </div>
          )}
        </div>
      )}

      {/* ────────────────────────────────────────────────────────────────
          ACCESSORIES SECTION
      ──────────────────────────────────────────────────────────────── */}
      <AccessoriesSection />

      {/* ────────────────────────────────────────────────────────────────
          SERVICE SPOTLIGHT
      ──────────────────────────────────────────────────────────────── */}
      <ServiceSpotlight />

      {/* ────────────────────────────────────────────────────────────────
          POPULAR PARTS
      ──────────────────────────────────────────────────────────────── */}
      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-foreground flex items-center justify-center text-background flex-shrink-0">
            <ArrowUpRight className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground">
              Popular Parts
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Top-rated parts across all categories
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {POPULAR_PARTS.map((part, i) => (
            <PartCard key={part.id} part={part} index={950 + i} isGrid />
          ))}
        </div>
      </section>

      {/* ────────────────────────────────────────────────────────────────
          OUT OF STOCK / REQUEST PARTS
      ──────────────────────────────────────────────────────────────── */}
      <OutOfStockSection />

      {/* ────────────────────────────────────────────────────────────────
          FOOTER — homepage
      ──────────────────────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-card py-8 text-center">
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
  );
}
