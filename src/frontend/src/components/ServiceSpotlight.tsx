import { Button } from "@/components/ui/button";
import {
  Clock,
  Droplet,
  Eye,
  Gauge,
  Settings,
  Shield,
  Snowflake,
} from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { toast } from "sonner";

interface Service {
  id: string;
  name: string;
  description: string;
  fromPrice: number;
  icon: ReactNode;
  iconBg: string;
  iconColor: string;
}

const SERVICES: Service[] = [
  {
    id: "oil-change",
    name: "Quick Oil Change",
    description:
      "Full synthetic oil change for most vehicles. Takes under 1 hour with filter replacement.",
    fromPrice: 45,
    icon: <Droplet className="w-5 h-5" />,
    iconBg: "bg-blue-50",
    iconColor: "text-blue-600",
  },
  {
    id: "rim-repaint",
    name: "Wheel Rim Repaint",
    description:
      "Professional powder coat or spray repaint for up to 4 rims. Multiple colour options.",
    fromPrice: 120,
    icon: <Settings className="w-5 h-5" />,
    iconBg: "bg-slate-100",
    iconColor: "text-slate-600",
  },
  {
    id: "headlight-restore",
    name: "Headlight Restoration",
    description:
      "Restore clarity to oxidized headlights. Same-day service with UV sealant coat.",
    fromPrice: 80,
    icon: <Eye className="w-5 h-5" />,
    iconBg: "bg-amber/10",
    iconColor: "text-amber",
  },
  {
    id: "ac-regas",
    name: "AC Regas & Service",
    description:
      "Recharge your AC refrigerant and check for leaks. Includes pressure test.",
    fromPrice: 95,
    icon: <Snowflake className="w-5 h-5" />,
    iconBg: "bg-sky-50",
    iconColor: "text-sky-500",
  },
  {
    id: "windshield-chip",
    name: "Windshield Chip Repair",
    description:
      "Invisible repair for chips up to 2cm. Prevents cracks from spreading further.",
    fromPrice: 55,
    icon: <Shield className="w-5 h-5" />,
    iconBg: "bg-emerald-50",
    iconColor: "text-emerald-600",
  },
  {
    id: "brake-flush",
    name: "Brake Fluid Flush",
    description:
      "Full brake fluid replacement with DOT4 fluid. Restores pedal feel and safety.",
    fromPrice: 65,
    icon: <Gauge className="w-5 h-5" />,
    iconBg: "bg-red-50",
    iconColor: "text-red-500",
  },
];

export function ServiceSpotlight() {
  const handleEnquire = (serviceName: string) => {
    toast.success("Enquiry sent!", {
      description: `Our team will contact you shortly about "${serviceName}".`,
    });
  };

  return (
    <section className="py-14 bg-card border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-foreground flex items-center justify-center text-background flex-shrink-0">
              <Clock className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-foreground">
                Quick Services
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                Professional services — no parts purchase required
              </p>
            </div>
          </div>
          <span className="text-xs text-muted-foreground bg-secondary px-2.5 py-1 rounded-full border border-border hidden sm:block">
            {SERVICES.length} services
          </span>
        </div>

        {/* Services grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SERVICES.map((service, i) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.06 }}
              className="bg-background rounded-2xl border border-border p-4 flex flex-col gap-3 hover:shadow-card transition-all duration-200"
              data-ocid={`service.item.${i + 1}`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${service.iconBg} ${service.iconColor}`}
                >
                  {service.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-semibold text-sm text-foreground leading-tight">
                    {service.name}
                  </h3>
                  <span className="text-xs font-bold text-foreground/70 mt-0.5 block">
                    From ${service.fromPrice}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-muted-foreground leading-relaxed line-clamp-2">
                {service.description}
              </p>

              <Button
                size="sm"
                onClick={() => handleEnquire(service.name)}
                className="w-full h-9 text-xs font-semibold rounded-xl bg-foreground text-background hover:bg-foreground/90 transition-colors mt-auto"
                data-ocid={`service.secondary_button.${i + 1}`}
              >
                Book / Enquire
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
