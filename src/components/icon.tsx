import { cn } from "@/lib/utils";

/**
 * Material Symbols Outlined icon (font loaded in the root layout).
 * Size follows the surrounding font-size; use `text-[18px]` etc. to scale.
 */
export function Icon({ name, className, filled = false }: { name: string; className?: string; filled?: boolean }) {
  return <span className={cn("material-symbols-outlined", filled && "icon-filled", className)} aria-hidden="true">{name}</span>;
}

/** Category icons used across cards, tiles and navigation. */
export const CATEGORY_ICON: Record<string, string> = {
  "word-tools": "text_fields",
  "age-calculators": "cake",
  "name-generators": "auto_awesome",
  "random-wheels": "casino",
  "unit-converters": "straighten",
};
