import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import type { Part } from "../backend";

export interface CartEntry {
  part: Part;
  quantity: number;
}

interface CartContextValue {
  cartEntries: CartEntry[];
  addToCart: (part: Part) => void;
  removeFromCart: (partId: string) => void;
  updateQuantity: (partId: string, delta: number) => void;
  clearCart: () => void;
  totalItems: number;
  partsSubtotal: number;
  totalInstallTime: number;
  totalLaborEstimate: number;
  estimatedDays: number;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartEntries, setCartEntries] = useState<CartEntry[]>([]);

  const addToCart = useCallback((part: Part) => {
    setCartEntries((prev) => {
      const existing = prev.find((e) => e.part.id === part.id);
      if (existing) {
        return prev.map((e) =>
          e.part.id === part.id ? { ...e, quantity: e.quantity + 1 } : e,
        );
      }
      return [...prev, { part, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((partId: string) => {
    setCartEntries((prev) => prev.filter((e) => e.part.id !== partId));
  }, []);

  const updateQuantity = useCallback((partId: string, delta: number) => {
    setCartEntries((prev) => {
      return prev
        .map((e) =>
          e.part.id === partId ? { ...e, quantity: e.quantity + delta } : e,
        )
        .filter((e) => e.quantity > 0);
    });
  }, []);

  const clearCart = useCallback(() => setCartEntries([]), []);

  const totalItems = cartEntries.reduce((sum, e) => sum + e.quantity, 0);

  const partsSubtotal = cartEntries.reduce((sum, e) => {
    const price =
      e.part.isOnSale && e.part.salePrice != null
        ? e.part.salePrice
        : e.part.price;
    return sum + price * e.quantity;
  }, 0);

  const totalInstallTime = cartEntries.reduce(
    (sum, e) => sum + e.part.installTimeHours * e.quantity,
    0,
  );

  const totalLaborEstimate = cartEntries.reduce(
    (sum, e) => sum + e.part.laborCostEstimate * e.quantity,
    0,
  );

  // 8 hours per working day, round up
  const estimatedDays = Math.ceil(totalInstallTime / 8);

  return (
    <CartContext.Provider
      value={{
        cartEntries,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        partsSubtotal,
        totalInstallTime,
        totalLaborEstimate,
        estimatedDays,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
