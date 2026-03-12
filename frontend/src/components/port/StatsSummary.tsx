import type { StatsSummary as StatsSummaryData } from "@/types";
import { formatDate, cn } from "@/lib/utils";

interface StatsSummaryProps {
  summary: StatsSummaryData | null | undefined;
  className?: string;
}

function getSourceLabel(sourceType: "computed" | "manual"): string {
  return sourceType === "computed" ? "Automatique" : "Référence éditoriale";
}

export default function StatsSummary({ summary, className }: StatsSummaryProps) {
  if (!summary || summary.display_stats.length === 0) {
    return null;
  }

  return (
    <section className={cn("border-b border-white/10 bg-[#071830]", className)}>
      <div className="container-site py-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[0.7rem] font-bold uppercase tracking-[0.22em] text-pabps-gold/80">
              Synthese operationnelle
            </p>
            <h2 className="mt-2 text-lg font-bold text-white">Indicateurs cles du reseau portuaire</h2>
          </div>
          {summary.updated_at && (
            <p className="text-xs text-white/60">
              Mise a jour: <span className="font-semibold text-white/85">{formatDate(summary.updated_at)}</span>
            </p>
          )}
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {summary.display_stats.map((item) => (
            <article
              key={`${item.key}-${item.label}`}
              className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-white/85">{item.label}</p>
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.14em]",
                    item.source_type === "computed"
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
                      : "border-amber-300/30 bg-amber-300/10 text-amber-100"
                  )}
                >
                  {getSourceLabel(item.source_type)}
                </span>
              </div>

              <div className="mt-5 flex items-end gap-2">
                <span className="text-3xl font-black leading-none text-pabps-gold">{item.value}</span>
                {item.unit ? (
                  <span className="pb-0.5 text-sm font-semibold uppercase tracking-[0.08em] text-white/65">
                    {item.unit}
                  </span>
                ) : null}
              </div>

              {(item.reference_date || item.source_note) && (
                <div className="mt-4 space-y-1.5 border-t border-white/10 pt-3 text-xs text-white/60">
                  {item.reference_date ? (
                    <p>Reference: {formatDate(item.reference_date)}</p>
                  ) : null}
                  {item.source_note ? <p>{item.source_note}</p> : null}
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
