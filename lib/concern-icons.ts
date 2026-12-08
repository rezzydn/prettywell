import type { LucideIcon } from "lucide-react";
import { Droplets, Flower2, Sparkles, Sun, Wind } from "lucide-react";

/** Maps the `concerns.icon` column to a lucide icon. Add an entry here for new icon keys. */
const CONCERN_ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  droplets: Droplets,
  flower2: Flower2,
  sun: Sun,
  wind: Wind,
};

export function concernIcon(key: string): LucideIcon {
  return CONCERN_ICONS[key] ?? Sparkles;
}
