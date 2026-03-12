// =============================================================================
// PABPS — Fil d'Ariane (Breadcrumbs)
// Accessibilité ARIA + Schema.org BreadcrumbList
// =============================================================================

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
  light?: boolean;
}

export default function Breadcrumbs({ items, className, light = false }: BreadcrumbsProps) {
  const allItems = items;

  // Schema.org pour le SEO
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: allItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: item.href
        ? `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}${item.href}`
        : undefined,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        suppressHydrationWarning
      />
      <nav
        aria-label="Fil d'Ariane"
        className={cn("py-3", className)}
      >
        <ol
          className="flex items-center flex-wrap gap-1 text-sm"
          itemScope
          itemType="https://schema.org/BreadcrumbList"
        >
          {allItems.map((item, index) => {
            const isLast = index === allItems.length - 1;
            return (
              <li
                key={index}
                className="flex items-center gap-1"
                itemProp="itemListElement"
                itemScope
                itemType="https://schema.org/ListItem"
              >
                {index === 0 && (
                  <Home className={cn("w-3.5 h-3.5 flex-shrink-0", light ? "text-white/50" : "text-pabps-gray-400")} />
                )}
                {index > 0 && (
                  <ChevronRight className={cn("w-3.5 h-3.5 flex-shrink-0", light ? "text-white/30" : "text-pabps-gray-300")} />
                )}

                {isLast ? (
                  <span
                    className={light ? "text-white/60 text-sm font-medium" : "breadcrumb-current"}
                    aria-current="page"
                    itemProp="name"
                  >
                    {item.label}
                  </span>
                ) : item.href ? (
                  <Link
                    href={item.href}
                    className={light ? "text-white/80 hover:text-white text-sm font-medium transition-colors" : "breadcrumb-item"}
                    itemProp="item"
                  >
                    <span itemProp="name">{item.label}</span>
                  </Link>
                ) : (
                  <span className={light ? "text-white/60 text-sm" : "breadcrumb-current"} itemProp="name">
                    {item.label}
                  </span>
                )}
                <meta itemProp="position" content={String(index + 1)} />
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
