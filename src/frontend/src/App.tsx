import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import type { CarProfile } from "./backend";
import { CartSheet } from "./components/CartSheet";
import { Dashboard } from "./components/Dashboard";
import { HeroSection } from "./components/HeroSection";
import { Navbar } from "./components/Navbar";
import { CartProvider } from "./context/CartContext";

export default function App() {
  const [carProfile, setCarProfile] = useState<CarProfile | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  const handleCarFound = (profile: CarProfile) => {
    setCarProfile(profile);
  };

  const handleChangeCar = () => {
    setCarProfile(null);
  };

  return (
    <CartProvider>
      <div className="min-h-screen bg-background font-body">
        <Navbar
          carProfile={carProfile}
          onCartClick={() => setCartOpen(true)}
          onChangeCar={handleChangeCar}
        />

        <main>
          {!carProfile ? (
            <HeroSection onCarFound={handleCarFound} />
          ) : (
            <Dashboard carProfile={carProfile} />
          )}
        </main>

        <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
        <Toaster position="top-right" richColors />
      </div>
    </CartProvider>
  );
}
