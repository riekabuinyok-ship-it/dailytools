"use client";
import { useRouter } from "next/navigation";
import { secureRandomInt } from "@/lib/utils";
import { Button } from "@/components/ui";
import { Icon } from "@/components/icon";

/** Picks a random tool and navigates to it. */
export function SurpriseMe({ tools, label = "Surprise me", variant = "tertiary", size = "lg", className }: {
  tools: { category: string; slug: string }[]; label?: string; variant?: "primary" | "accent" | "secondary" | "tertiary" | "ghost"; size?: "sm" | "md" | "lg"; className?: string;
}) {
  const router = useRouter();
  return (
    <Button type="button" variant={variant} size={size} className={className} onClick={() => { if (!tools.length) return; const t = tools[secureRandomInt(tools.length)]; router.push(`/${t.category}/${t.slug}`); }}>
      <Icon name="shuffle" className="text-[18px]" /> {label}
    </Button>
  );
}
