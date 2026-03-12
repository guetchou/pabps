import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTariffs } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import TaxSimulatorCard from "@/components/port/TaxSimulatorCard";
import { formatDate } from "@/lib/utils";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Barèmes",
  description:
    "Consultez les barèmes et tarifs en vigueur au Port Autonome de Brazzaville et Ports Secondaires (PABPS).",
};

export default async function BaremesPage() {
  const tariffs = await getTariffs();

  if (!tariffs || tariffs.length === 0) notFound();
  const firstTariff = tariffs[0];

  return (
    <>
      <PageHeader
        title="Barèmes"
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Barèmes", href: "/barremes" },
        ]}
      />

      <section className="container-site py-12 space-y-16">
        <TaxSimulatorCard />

        {tariffs.length === 1 && firstTariff ? (
          /* Single tariff — display directly */
          <TariffSection tariff={firstTariff} />
        ) : (
          /* Multiple tariffs — display as labelled sections */
          tariffs.map((tariff, index) => (
            <div key={index} className="border-t border-pabps-gray-200 pt-10 first:border-t-0 first:pt-0">
              <TariffSection tariff={tariff} />
            </div>
          ))
        )}
      </section>
    </>
  );
}

/* ---------- sub-component (server) ---------- */
import type { TariffPage } from "@/types";

function TariffSection({ tariff }: { tariff: TariffPage }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h2 className="text-2xl font-bold text-pabps-navy-800">{tariff.title}</h2>
        {tariff.effective_date && (
          <span className="inline-block rounded-full bg-pabps-teal-50 px-4 py-1 text-sm font-medium text-pabps-teal-700">
            En vigueur depuis le {formatDate(tariff.effective_date)}
          </span>
        )}
      </div>

      {tariff.intro && (
        <p className="text-pabps-gray-700 leading-relaxed max-w-3xl">{tariff.intro}</p>
      )}

      {tariff.body && tariff.body.length > 0 && (
        <StreamFieldRenderer blocks={tariff.body} />
      )}
    </div>
  );
}
