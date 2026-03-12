import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Waves,
  Construction,
  Leaf,
  AlertTriangle,
  Gauge,
} from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";
import { getHydrologyVigilance } from "@/lib/api";
import type { HydrologyStatus } from "@/types";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Environnement & Fleuve",
  description:
    "Hydrologie, dragage durable et Port Vert avec vigilance hydrologique pour le corridor fluvial du PABPS.",
};

function statusBadge(status: HydrologyStatus) {
  if (status === "alerte_etiage") {
    return { label: "Alerte étiage", style: "bg-rose-100 text-rose-700 border-rose-200" };
  }
  if (status === "vigilance") {
    return { label: "Vigilance", style: "bg-amber-100 text-amber-700 border-amber-200" };
  }
  return { label: "Normal", style: "bg-emerald-100 text-emerald-700 border-emerald-200" };
}

export default async function EnvironnementFleuvePage() {
  let vigilance = null;
  try {
    vigilance = await getHydrologyVigilance();
  } catch {
    vigilance = null;
  }
  const stations = vigilance?.stations ?? [];

  return (
    <>
      <PageHeader
        title="Environnement & Fleuve"
        subtitle="Préserver le bassin du Congo tout en sécurisant la performance logistique."
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Environnement & Fleuve", href: "/environnement-fleuve" },
        ]}
      />

      <section className="container-site py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <article id="hydrologie" className="card-institutional p-6 border border-pabps-gray-100 scroll-mt-24">
            <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center mb-4">
              <Waves className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-pabps-navy-800 mb-2">Hydrologie</h2>
            <p className="text-sm text-pabps-gray-600">
              Suivi des niveaux d'eau, tendances saisonnières et impact sur la navigabilité.
            </p>
          </article>

          <article className="card-institutional p-6 border border-pabps-gray-100">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-4">
              <Construction className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-pabps-navy-800 mb-2">Dragage</h2>
            <p className="text-sm text-pabps-gray-600">
              Planification des zones prioritaires et valorisation durable des sédiments.
            </p>
          </article>

          <article className="card-institutional p-6 border border-pabps-gray-100">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4">
              <Leaf className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-pabps-navy-800 mb-2">Port Vert</h2>
            <p className="text-sm text-pabps-gray-600 mb-4">
              Réduction de l'empreinte carbone et gestion responsable des impacts environnementaux.
            </p>
            <Link href="/engagement-durable" className="inline-flex items-center gap-1.5 text-sm font-semibold text-pabps-blue-700">
              Découvrir la vision Port Vert
              <ArrowRight className="w-4 h-4" />
            </Link>
          </article>
        </div>

        <div className="card-institutional p-6 md:p-8 border border-cyan-100">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest font-semibold text-cyan-700 mb-2">
            <AlertTriangle className="w-4 h-4" />
            Vigilance hydrologique
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-pabps-navy-800 mb-2">
            Alerte étiage et priorisation du dragage
          </h2>
          <p className="text-sm text-pabps-gray-600 mb-6">
            Ce module informe les transporteurs des zones critiques en basses eaux
            et appuie la planification quotidienne des convois.
          </p>

          {stations.length > 0 ? (
            <div className="space-y-3">
              {stations.map((row) => {
                const status = statusBadge(row.status);
                return (
                  <div
                    key={row.station}
                    className="rounded-xl border border-pabps-gray-100 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-pabps-navy-800">
                        {row.station}
                      </div>
                      <div className="text-xs text-pabps-gray-500">
                        Seuil critique: {row.threshold.toFixed(1)} m
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-pabps-navy-700">
                        <Gauge className="w-4 h-4" />
                        {row.level.toFixed(1)} m
                      </div>
                      <span className={`text-xs font-semibold uppercase tracking-wide border rounded-full px-3 py-1 ${status.style}`}>
                        {status.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-cyan-300 bg-cyan-50/50 p-4 text-sm text-pabps-gray-700">
              Aucun bulletin hydrologique publié pour le moment. Publiez un bulletin CMS
              pour activer la vigilance.
            </div>
          )}
        </div>
      </section>
    </>
  );
}
