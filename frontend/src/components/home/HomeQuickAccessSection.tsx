// =============================================================================
// PABPS — Direct Accès — Design institutionnel sobre & moderne
// =============================================================================

import Link from "next/link";
import {
  CloudSun,
  Gauge,
  Calculator,
  Search,
  Ship,
  ArrowRight,
  AlertTriangle,
  Activity,
} from "lucide-react";
import type { HydrologyVigilance, HydrologyStatus } from "@/types";

interface HomeQuickAccessSectionProps {
  vigilance: HydrologyVigilance | null;
}

function getStatus(status: HydrologyStatus) {
  if (status === "alerte_etiage") return { label: "Alerte étiage",  dot: "bg-rose-500",   text: "text-rose-600"  };
  if (status === "vigilance")    return { label: "Vigilance",       dot: "bg-amber-400",  text: "text-amber-600" };
  return                                { label: "Normal",          dot: "bg-emerald-500", text: "text-emerald-600" };
}

export default function HomeQuickAccessSection({ vigilance }: HomeQuickAccessSectionProps) {
  const station =
    vigilance?.stations?.find((s) => s.status !== "normal") ??
    vigilance?.stations?.[0] ??
    null;
  const statusCfg = station ? getStatus(station.status) : null;

  return (
    <section
      className="relative -mt-10 z-20 pb-0"
      aria-labelledby="direct-access-title"
    >
      <div className="container-site">

        {/* Carte principale — glassmorphism */}
        <div className="rounded-2xl border border-white/30 shadow-[0_8px_32px_rgba(10,35,66,0.18)] backdrop-blur-md"
          style={{ background: "rgba(255,255,255,0.72)" }}>

          {/* Barre de titre */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/40">
            <div className="flex items-center gap-3">
              <div className="w-1 h-5 rounded-full bg-pabps-navy" />
              <h2 id="direct-access-title" className="text-sm font-bold text-slate-900 uppercase tracking-[0.12em]">
                Accès direct
              </h2>
            </div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-widest hidden sm:block">
              Outils opérationnels
            </span>
          </div>

          {/* Grille des 3 outils */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/40">

            {/* ── Outil 1 : Hydrologie ── */}
            <article className="group p-6 hover:bg-white/40 transition-colors duration-200">
              <div className="flex items-start gap-4">
                {/* Icône */}
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/60 border border-white/50 flex items-center justify-center group-hover:bg-white/80 transition-colors shadow-sm">
                  <CloudSun className="w-5 h-5 text-slate-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 mb-0.5">
                    Météo & Niveau du fleuve
                  </h3>

                  {station ? (
                    <>
                      <p className="text-xs text-slate-500 mb-3">
                        Station : <span className="font-medium text-slate-700">{station.station}</span>
                      </p>
                      <div className="flex items-center gap-3">
                        {/* Niveau */}
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-black text-slate-900 leading-none">
                            {station.level.toFixed(1)}
                          </span>
                          <span className="text-xs font-semibold text-slate-400">m</span>
                        </div>
                        {/* Badge statut */}
                        {statusCfg && (
                          <div className="flex items-center gap-1.5 bg-white/70 border border-white/60 rounded-full px-2.5 py-1">
                            <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${statusCfg.dot}`} />
                            <span className={`text-xs font-semibold ${statusCfg.text}`}>
                              {statusCfg.label}
                            </span>
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-xs text-slate-400 mt-1">
                      Bulletin hydrologique indisponible.
                    </p>
                  )}

                  <Link
                    href="/environnement-fleuve#hydrologie"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-pabps-navy hover:text-pabps-blue-700 transition-colors mt-3"
                  >
                    Voir le bulletin complet
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>

            {/* ── Outil 2 : Calculateur ── */}
            <article className="group p-6 hover:bg-white/40 transition-colors duration-200">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/60 border border-white/50 flex items-center justify-center group-hover:bg-white/80 transition-colors shadow-sm">
                  <Calculator className="w-5 h-5 text-slate-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 mb-1">
                    Calculateur de redevances
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mb-4">
                    Estimez les taxes portuaires à partir de la grille tarifaire officielle.
                  </p>
                  <Link
                    href="/barremes"
                    className="inline-flex items-center gap-2 text-xs font-bold text-white bg-pabps-navy hover:bg-pabps-blue-800 px-4 py-2 rounded-lg transition-colors"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    Ouvrir le simulateur
                  </Link>
                </div>
              </div>
            </article>

            {/* ── Outil 3 : Recherche navire ── */}
            <article className="group p-6 hover:bg-white/40 transition-colors duration-200">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/60 border border-white/50 flex items-center justify-center group-hover:bg-white/80 transition-colors shadow-sm">
                  <Ship className="w-5 h-5 text-slate-600" />
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-900 mb-1">
                    Recherche navire / barge
                  </h3>
                  <p className="text-xs text-slate-500 mb-3">
                    Navire, barge ou référence de convoi.
                  </p>
                  <form action="/recherche" method="get">
                    <div className="flex gap-2">
                      <input
                        type="search"
                        name="q"
                        minLength={2}
                        required
                        placeholder="Ex : Barge Congo 12…"
                        className="flex-1 min-w-0 text-xs px-3 py-2 rounded-lg border border-white/60 bg-white/70 backdrop-blur-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-pabps-navy/20 focus:border-pabps-navy focus:bg-white/90 transition-all"
                      />
                      <button
                        type="submit"
                        aria-label="Lancer la recherche"
                        className="flex-shrink-0 w-8 h-8 flex items-center justify-center rounded-lg bg-pabps-navy hover:bg-pabps-blue-800 text-white transition-colors"
                      >
                        <Search className="w-4 h-4" />
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </article>

          </div>
        </div>
      </div>
    </section>
  );
}
