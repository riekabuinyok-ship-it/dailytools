import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Page heading used by directory and informational pages. */
export function PageHeader({ title, description, eyebrow, children, className }: { title: string; description?: string; eyebrow?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("mx-auto max-w-7xl px-gutter-md pt-section-md lg:px-page-margin", className)}>
      {eyebrow && <span className="font-mono text-label-sm uppercase text-primary">{eyebrow}</span>}
      <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">{title}</h1>
      {description && <p className="mt-gutter-sm max-w-2xl font-body text-body-md text-on-surface-variant">{description}</p>}
      {children}
    </div>
  );
}
