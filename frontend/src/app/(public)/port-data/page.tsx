import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Radar } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import { getPortDataSummary, getStandardPage } from "@/lib/api";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Port Data",
  description:
    "Statistiques portuaires, open data, rapports et observatoire économique du PABPS.",
};

function RatioBar({
  value,
  color,
  maxValue,
}: {
  value: number;
  color: string;
  maxValue: number;
}) {
  const width = `${Math.max(8, Math.round((value / maxValue) * 100))}%`;
  return (
    <div className="h-2.5 w-full rounded-full bg-pabps-gray-100 overflow-hidden">
      <div
        className="h-full rounded-full"
        style={{ width, backgroundColor: color }}
      />
    </div>
  );
}

export default async function PortDataPage() {
  const page = await getStandardPage("port-data");
  if (!page) notFound();
  let summary = null;
  try {
    summary = await getPortDataSummary();
  } catch {
    summary = null;
  }
  const series = summary?.series ?? [];
  const maxValue =
    series.length > 0
      ? Math.max(...series.flatMap((row) => [row.bois, row.hydrocarbures, row.vivriers]))
      : 1;

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/port-data" },
        ]}
      />

      <section className="container-site py-12 space-y-10">
        {page.body && page.body.length > 0 && <StreamFieldRenderer blocks={page.body} />}

        <div className="card-institutional p-6 md:p-8 border border-cyan-100">
          <div className="flex items-center gap-2 text-cyan-800 text-xs uppercase tracking-widest font-semibold mb-2">
            <Radar className="w-4 h-4" />
            Observatoire économique
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-pabps-navy-800 mb-2">
            Évolution des tonnages par segment
          </h2>
          <p className="text-sm text-pabps-gray-600 mb-6">
            {summary?.meta?.source
              ? `Source: ${summary.meta.source} (${summary.meta.unit}).`
              : "Aucune source de données publiée."}
          </p>

          {series.length > 0 ? (
            <div className="space-y-4">
              {series.map((row) => (
                <div key={row.year} className="rounded-xl border border-pabps-gray-100 p-4">
                  <div className="font-semibold text-pabps-navy-800 mb-3">{row.year}</div>
                  <div className="space-y-3 text-xs">
                    <div className="grid grid-cols-[90px_1fr_52px] gap-3 items-center">
                      <span className="font-semibold text-pabps-gray-700">Bois</span>
                      <RatioBar value={row.bois} color="#1565C0" maxValue={maxValue} />
                      <span className="text-right font-semibold text-pabps-navy-800">{row.bois}</span>
                    </div>
                    <div className="grid grid-cols-[90px_1fr_52px] gap-3 items-center">
                      <span className="font-semibold text-pabps-gray-700">Hydrocarbures</span>
                      <RatioBar value={row.hydrocarbures} color="#0D9488" maxValue={maxValue} />
                      <span className="text-right font-semibold text-pabps-navy-800">{row.hydrocarbures}</span>
                    </div>
                    <div className="grid grid-cols-[90px_1fr_52px] gap-3 items-center">
                      <span className="font-semibold text-pabps-gray-700">Vivriers</span>
                      <RatioBar value={row.vivriers} color="#B8860B" maxValue={maxValue} />
                      <span className="text-right font-semibold text-pabps-navy-800">{row.vivriers}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-cyan-300 bg-cyan-50/50 p-4 text-sm text-pabps-gray-700">
              Aucune série statistique publiée pour le moment. Publiez un dataset dans le CMS
              pour alimenter cette section.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
