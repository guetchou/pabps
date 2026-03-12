// =============================================================================
// PABPS — En-tête de page — Design moderne vibrant
// =============================================================================

import Breadcrumbs, { type BreadcrumbItem } from "@/components/layout/Breadcrumbs";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  className?: string;
  variant?: "default" | "dark" | "teal";
}

export default function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  className,
  variant = "default",
}: PageHeaderProps) {

  if (variant === "dark") {
    return (
      <div className={cn("relative overflow-hidden bg-pabps-navy", className)}>
        <div className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: "radial-gradient(circle at 70% 50%, #1565C0 0%, transparent 60%)" }}
        />
        <div className="relative container-site py-10 md:py-14">
          {breadcrumbs && (
            <Breadcrumbs items={breadcrumbs} className="mb-4 [&_*]:text-pabps-gray-400 [&_a:hover]:text-white" />
          )}
          <div className="w-10 h-1 rounded-full bg-pabps-gold mb-4" />
          <h1 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">{title}</h1>
          {subtitle && (
            <p className="mt-2 text-base text-pabps-gray-400 max-w-2xl">{subtitle}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        background: "linear-gradient(135deg, #0A2342 0%, #0D3567 50%, #1565C0 100%)",
      }}
    >
      {/* Lueurs colorées */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `
            radial-gradient(ellipse at 90% 0%, rgba(13,148,136,0.25) 0%, transparent 50%),
            radial-gradient(ellipse at 10% 100%, rgba(184,134,11,0.15) 0%, transparent 50%)
          `,
        }}
      />

      {/* Bandeau tricolore Congo */}
      <div className="absolute top-0 left-0 right-0 flex">
        <span className="flex-1 h-1 bg-emerald-500" />
        <span className="flex-1 h-1 bg-amber-400" />
        <span className="flex-1 h-1 bg-red-500" />
      </div>

      <div className="relative container-site pt-10 pb-12 md:pt-12 md:pb-16">
        {breadcrumbs && (
          <Breadcrumbs
            items={breadcrumbs}
            className="mb-5 [&_.breadcrumb-item]:text-white/55 [&_.breadcrumb-item:hover]:text-white [&_.breadcrumb-current]:text-white/90 [&_svg]:text-white/35"
          />
        )}

        {/* Accent teal + gold */}
        <div className="flex items-center gap-2 mb-4">
          <span className="w-8 h-1 rounded-full bg-pabps-gold" />
          <span className="w-3 h-1 rounded-full bg-teal-400 opacity-70" />
        </div>

        <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight tracking-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 text-base md:text-lg text-white/65 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
