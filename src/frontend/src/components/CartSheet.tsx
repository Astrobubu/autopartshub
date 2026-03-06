import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import {
  CalendarClock,
  Clock,
  Loader2,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  Wrench,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCart } from "../context/CartContext";
import { getPartImage } from "../data/mockParts";
import { useActor } from "../hooks/useActor";

interface CartSheetProps {
  open: boolean;
  onClose: () => void;
}

export function CartSheet({ open, onClose }: CartSheetProps) {
  const {
    cartEntries,
    removeFromCart,
    updateQuantity,
    clearCart,
    totalItems,
    partsSubtotal,
    totalInstallTime,
    totalLaborEstimate,
    estimatedDays,
  } = useCart();

  const [homeService, setHomeService] = useState(false);
  const [pickupAddress, setPickupAddress] = useState("");
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);

  const { actor } = useActor();

  const handleBookService = async () => {
    if (homeService && !pickupAddress.trim()) {
      toast.error("Please enter a pickup address for home service.");
      return;
    }

    setBooking(true);
    try {
      if (actor && homeService) {
        await actor.createServiceBooking(pickupAddress.trim());
      } else {
        // Simulate
        await new Promise((r) => setTimeout(r, 1000));
      }
      setBooked(true);
      clearCart();
      toast.success("Booking confirmed!", {
        description: homeService
          ? `We'll pick up your car at ${pickupAddress}. Estimated ${estimatedDays} day(s).`
          : "Your order has been placed successfully.",
      });
    } catch {
      toast.error("Failed to place booking. Please try again.");
    } finally {
      setBooking(false);
    }
  };

  const handleClose = () => {
    if (booked) setBooked(false);
    onClose();
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent
        className="w-full sm:max-w-[480px] p-0 flex flex-col"
        data-ocid="cart.sheet"
      >
        {/* Header */}
        <SheetHeader className="px-6 py-5 border-b border-border flex-shrink-0">
          <div className="flex items-center justify-between">
            <SheetTitle className="font-display font-bold text-lg flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-amber" />
              Your Cart
              {totalItems > 0 && (
                <span className="text-sm font-normal text-muted-foreground">
                  ({totalItems} item{totalItems !== 1 ? "s" : ""})
                </span>
              )}
            </SheetTitle>
            <SheetClose asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-xl hover:bg-muted"
                data-ocid="cart.close_button"
              >
                <X className="w-4 h-4" />
              </Button>
            </SheetClose>
          </div>
        </SheetHeader>

        {/* Booked success state */}
        <AnimatePresence>
          {booked && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex-1 flex flex-col items-center justify-center p-8 text-center"
              data-ocid="cart.success_state"
            >
              <div className="w-16 h-16 rounded-full bg-amber/10 border border-amber/20 flex items-center justify-center mb-4">
                <span className="text-3xl">✅</span>
              </div>
              <h3 className="font-display text-xl font-bold text-foreground mb-2">
                Booking Confirmed!
              </h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                {homeService
                  ? `A technician will pick up your car at the provided address. Estimated completion: ${estimatedDays} day(s).`
                  : "Your order has been placed. We'll contact you to arrange installation."}
              </p>
              <Button
                onClick={handleClose}
                className="rounded-xl bg-foreground text-background"
              >
                Continue Shopping
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        {!booked && cartEntries.length === 0 && (
          <div
            className="flex-1 flex flex-col items-center justify-center p-8 text-center"
            data-ocid="cart.empty_state"
          >
            <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
              <ShoppingBag className="w-7 h-7 text-muted-foreground/50" />
            </div>
            <h3 className="font-display text-base font-semibold text-foreground mb-2">
              Your cart is empty
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Browse parts and add them to your cart to get started.
            </p>
            <Button
              variant="outline"
              className="rounded-xl"
              onClick={handleClose}
              data-ocid="cart.cancel_button"
            >
              Browse Parts
            </Button>
          </div>
        )}

        {/* Cart items */}
        {!booked && cartEntries.length > 0 && (
          <>
            <ScrollArea className="flex-1 px-6">
              <div className="py-4 space-y-3">
                {cartEntries.map((entry, i) => {
                  const displayPrice =
                    entry.part.isOnSale && entry.part.salePrice != null
                      ? entry.part.salePrice
                      : entry.part.price;
                  const image = getPartImage(entry.part.imageKey);

                  return (
                    <motion.div
                      key={entry.part.id}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.2 }}
                      className="flex gap-3 p-3 rounded-2xl bg-muted/40 border border-border/50"
                      data-ocid={`cart.item.${i + 1}`}
                    >
                      {/* Image */}
                      <div className="w-16 h-14 rounded-xl overflow-hidden flex-shrink-0 bg-muted">
                        <img
                          src={image}
                          alt={entry.part.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Details */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-foreground line-clamp-1 leading-tight">
                          {entry.part.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                          <span className="flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            {(
                              entry.part.installTimeHours * entry.quantity
                            ).toFixed(1)}
                            h
                          </span>
                          <span>·</span>
                          <span className="flex items-center gap-0.5">
                            <Wrench className="w-3 h-3" />
                            ~$
                            {(
                              entry.part.laborCostEstimate * entry.quantity
                            ).toFixed(0)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <span className="font-display font-bold text-sm text-foreground">
                            ${(displayPrice * entry.quantity).toFixed(2)}
                          </span>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => updateQuantity(entry.part.id, -1)}
                              className="w-6 h-6 rounded-lg bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-6 text-center text-sm font-semibold">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(entry.part.id, 1)}
                              className="w-6 h-6 rounded-lg bg-background border border-border flex items-center justify-center hover:bg-muted transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeFromCart(entry.part.id)}
                              className="w-6 h-6 rounded-lg bg-background border border-destructive/20 flex items-center justify-center hover:bg-destructive/5 transition-colors ml-1"
                            >
                              <Trash2 className="w-3 h-3 text-destructive/60" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </ScrollArea>

            {/* Totals + Service */}
            <div className="flex-shrink-0 px-6 pb-6 space-y-4 border-t border-border pt-4">
              {/* Totals */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Parts Subtotal</span>
                  <span className="font-semibold text-foreground">
                    ${partsSubtotal.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    Total Install Time
                  </span>
                  <span className="font-semibold text-foreground">
                    {totalInstallTime.toFixed(1)} hrs
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <Wrench className="w-3.5 h-3.5" />
                    Est. Labor Cost
                  </span>
                  <span className="font-semibold text-foreground">
                    ~${totalLaborEstimate.toFixed(2)}
                  </span>
                </div>

                <p className="text-[11px] text-muted-foreground italic leading-relaxed">
                  * Labor costs are estimates only and will be finalized after
                  the technician completes the job.
                </p>
              </div>

              <Separator />

              {/* Home Service Toggle */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-semibold text-foreground flex items-center gap-2">
                      <Truck className="w-4 h-4 text-amber" />
                      Home Service
                    </Label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      We pick up your car, install all parts & return it.
                    </p>
                  </div>
                  <Switch
                    checked={homeService}
                    onCheckedChange={setHomeService}
                    data-ocid="cart.home_service_toggle"
                    className="data-[state=checked]:bg-foreground"
                  />
                </div>

                <AnimatePresence>
                  {homeService && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden space-y-3"
                    >
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-amber" />
                          Pickup Address
                        </Label>
                        <Input
                          placeholder="Enter your full address..."
                          value={pickupAddress}
                          onChange={(e) => setPickupAddress(e.target.value)}
                          className="rounded-xl h-9 text-sm border-border focus-visible:ring-amber/40"
                          data-ocid="cart.address_input"
                        />
                      </div>

                      {totalInstallTime > 0 && (
                        <div className="flex items-center gap-2 p-3 rounded-xl bg-amber/10 border border-amber/20">
                          <CalendarClock className="w-4 h-4 text-amber flex-shrink-0" />
                          <div>
                            <p className="text-xs font-semibold text-foreground">
                              Estimated completion: {estimatedDays} day
                              {estimatedDays !== 1 ? "s" : ""}
                            </p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">
                              Based on {totalInstallTime.toFixed(1)} hrs total
                              install time (8 hrs/day)
                            </p>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Separator />

              {/* Total */}
              <div className="flex justify-between">
                <span className="font-display font-bold text-base text-foreground">
                  Total
                </span>
                <span className="font-display font-bold text-base text-foreground">
                  $
                  {(
                    partsSubtotal + (homeService ? totalLaborEstimate : 0)
                  ).toFixed(2)}
                  {homeService && (
                    <span className="text-xs font-normal text-muted-foreground ml-1">
                      + labor
                    </span>
                  )}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 rounded-xl text-sm h-10"
                  onClick={handleClose}
                  data-ocid="cart.cancel_button"
                >
                  Continue Shopping
                </Button>
                <Button
                  className="flex-1 rounded-xl text-sm h-10 bg-amber text-white hover:bg-amber-dark font-semibold shadow-amber"
                  onClick={handleBookService}
                  disabled={booking}
                  data-ocid="cart.checkout_button"
                >
                  {booking ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Booking...
                    </>
                  ) : homeService ? (
                    "Book Home Service"
                  ) : (
                    "Place Order"
                  )}
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
