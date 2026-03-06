import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Car, ChevronDown, ShoppingCart, Wrench } from "lucide-react";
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
    <header className="glass-nav sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-foreground flex items-center justify-center flex-shrink-0">
            <Wrench className="w-4 h-4 text-background" />
          </div>
          <span className="font-display font-bold text-lg text-foreground tracking-tight">
            AutoPartsHub
          </span>
        </div>

        {/* Center: Car Profile (when loaded) */}
        {carProfile && (
          <button
            type="button"
            onClick={onChangeCar}
            className="hidden md:flex items-center gap-3 px-4 py-2 rounded-2xl bg-secondary hover:bg-muted transition-colors group"
          >
            <div className="flex items-center gap-2.5">
              <Car className="w-4 h-4 text-muted-foreground flex-shrink-0" />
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
              className="md:hidden text-xs text-muted-foreground hover:text-foreground transition-colors font-medium"
            >
              Change Car
            </button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-xl hover:bg-secondary"
            onClick={onCartClick}
            data-ocid="nav.cart_button"
          >
            <ShoppingCart className="w-5 h-5" />
            {totalItems > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs rounded-full bg-foreground text-background border-0 font-bold">
                {totalItems > 99 ? "99+" : totalItems}
              </Badge>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
