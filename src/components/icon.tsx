import { cn } from "@/lib/utils";
import {
  ArrowDown, ArrowDownAZ, ArrowLeftRight, ArrowRight, ArrowUp, Cake, Calculator, Calendar, Check,
  ChevronRight, ChevronsUpDown, Clock, Copy, Dices, Download, Heart, Info, LayoutGrid, Lightbulb, Lock,
  LogOut, Maximize, Menu, MonitorSmartphone, Moon, MousePointerClick, Play, Plus, RotateCcw, Ruler, Search,
  SearchX, Shapes, Share2, Shield, Shuffle, Sparkles, Sun, Tag, Trophy, Type, UserX, Users, Volume2,
  VolumeX, Wrench, X, Zap, type LucideIcon,
} from "lucide-react";

/**
 * Icon component backed by inline SVG (Lucide) instead of the Material Symbols icon font.
 *
 * The font version shipped a ~1.1 MB variable font on every page load; inline SVG icons are
 * tree-shaken into the page bundle and add no network request. Names are kept identical to the
 * Material Symbols names used across the site so call sites do not change.
 */
const ICONS: Record<string, LucideIcon> = {
  add: Plus,
  ads_click: MousePointerClick,
  apps: LayoutGrid,
  arrow_downward: ArrowDown,
  arrow_forward: ArrowRight,
  arrow_upward: ArrowUp,
  auto_awesome: Sparkles,
  bolt: Zap,
  cake: Cake,
  calculate: Calculator,
  calendar_month: Calendar,
  casino: Dices,
  category: Shapes,
  check: Check,
  chevron_right: ChevronRight,
  clock: Clock,
  close: X,
  content_copy: Copy,
  dark_mode: Moon,
  devices: MonitorSmartphone,
  download: Download,
  emoji_events: Trophy,
  favorite: Heart,
  fullscreen: Maximize,
  handyman: Wrench,
  info: Info,
  light_mode: Sun,
  lightbulb: Lightbulb,
  lock: Lock,
  logout: LogOut,
  menu: Menu,
  no_accounts: UserX,
  play_arrow: Play,
  refresh: RotateCcw,
  search: Search,
  search_off: SearchX,
  sell: Tag,
  share: Share2,
  shield_lock: Shield,
  shuffle: Shuffle,
  sort_by_alpha: ArrowDownAZ,
  straighten: Ruler,
  swap_horiz: ArrowLeftRight,
  text_fields: Type,
  unfold_more: ChevronsUpDown,
  users: Users,
  volume_off: VolumeX,
  volume_up: Volume2,
};

export function Icon({ name, className, filled = false }: { name: string; className?: string; filled?: boolean }) {
  const Component = ICONS[name];
  if (!Component) {
    // Unknown names must fail loudly in development rather than silently rendering nothing.
    if (process.env.NODE_ENV !== "production") console.warn(`Unknown icon: ${name}`);
    return null;
  }
  const solid = filled || (className ?? "").includes("icon-filled");
  return (
    <Component
      className={cn("inline-block h-[1em] w-[1em] shrink-0", className)}
      strokeWidth={2}
      fill={solid ? "currentColor" : "none"}
      aria-hidden="true"
      focusable="false"
    />
  );
}

/** Category icons used across cards, tiles and navigation. */
export const CATEGORY_ICON: Record<string, string> = {
  "word-tools": "text_fields",
  "age-calculators": "cake",
  "name-generators": "auto_awesome",
  "random-wheels": "casino",
  "unit-converters": "straighten",
};

export const ICON_NAMES = Object.keys(ICONS);
