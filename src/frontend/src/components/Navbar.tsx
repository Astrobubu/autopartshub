import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, Phone, ShoppingCart, Wrench } from "lucide-react";
import type { CarProfile } from "../backend";
import { useCart } from "../context/CartContext";

interface NavbarProps {
  carProfile: CarProfile | null;
  onCartClick: () => void;
  onChangeCar: () => void;
}

export function Navbar({ carProfile, onCartClick, onChangeCar }: NavbarProps) {
  const { totalItems } = useCart();

  return (
    <header className="sticky top-0 z-50">
      {/* Top utility bar */}
      <div className="bg-foreground text-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-8 text-[11px]">
          <p className="font-medium tracking-wide">
            Free shipping on orders over <span className="text-amber font-bold">$99</span>
          </p>
          <div className="hidden sm:flex items-center gap-4">
            <span className="flex items-center gap-1 opacity-70">
              <Phone className="w-3 h-3" />
              1-800-AUTO-HUB
            </span>
            <span className="opacity-40">|</span>
            <span className="opacity-70">Mon–Fri: 8AM – 6PM</span>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <div className="glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber flex items-center justify-center flex-shrink-0 shadow-amber">
              <Wrench className="w-4.5 h-4.5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-lg text-foreground tracking-tight leading-tight">
                AutoParts<span className="text-amber">Hub</span>
              </span>
              <span className="text-[9px] font-medium text-muted-foreground uppercase tracking-widest leading-none hidden sm:block">
                Quality Parts · Fair Prices
              </span>
            </div>
          </div>

          {/* Center: Car Profile (when loaded) */}
          {carProfile && (
            <button
              type="button"
              onClick={onChangeCar}
              className="hidden md:flex items-center gap-3 px-4 py-2 rounded-2xl bg-secondary hover:bg-muted transition-colors group border border-border"
            >
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-amber/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">🚙</span>
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-foreground leading-tight">
                    {carProfile.year.toString()} {carProfile.make}{" "}
                    {carProfile.model}
                  </p>
                  <p className="text-xs text-muted-foreground leading-tight">
                    {carProfile.color} · {carProfile.engine} · {carProfile.trim}
                  </p>
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground transition-colors" />
            </button>
          )}

          {/* Right: Cart */}
          <div className="flex items-center gap-3">
            {carProfile && (
              <button
                type="button"
                onClick={onChangeCar}
                className="md:hidden text-xs text-amber hover:text-amber-dark transition-colors font-semibold"
              >
                Change Car
              </button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-xl hover:bg-amber/10"
              onClick={onCartClick}
              data-ocid="nav.cart_button"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalItems > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs rounded-full bg-amber text-white border-0 font-bold shadow-amber">
                  {totalItems > 99 ? "99+" : totalItems}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
