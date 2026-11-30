import {
  Clock,
  Disc3,
  Drill,
  Flame,
  Hammer,
  HardHat,
  type LucideIcon,
  type LucideProps,
  Magnet,
  PlugZap,
  Rocket,
  Ruler,
  Shapes,
  Wind,
  Zap,
} from "lucide-react";

/** Icon per top category, drawn while its image files are missing from public/ (pnpm images:check). */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "24-hrs-delivery": Clock,
  "cutting-drilling": Drill,
  "power-tools": Zap,
  "measuring-inspection": Ruler,
  "hand-tools": Hammer,
  "safety-supplies": HardHat,
  "clamping-workholding": Magnet,
  abrasives: Disc3,
  welding: Flame,
  electricals: PlugZap,
  "ts-express": Rocket,
  pneumatics: Wind,
};

export function CategoryIcon({ slug, ...props }: LucideProps & { slug: string }) {
  const Icon = CATEGORY_ICONS[slug] ?? Shapes;
  return <Icon {...props} />;
}
