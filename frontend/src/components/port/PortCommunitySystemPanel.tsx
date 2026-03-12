"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Anchor, Package, UserRound, ArrowRightLeft } from "lucide-react";
import type { PCSDashboard } from "@/types";

type Role = "armateur" | "chargeur" | "passager";

const ROLE_ICONS: Record<Role, ReactNode> = {
  armateur: <Anchor className="w-4 h-4" />,
  chargeur: <Package className="w-4 h-4" />,
  passager: <UserRound className="w-4 h-4" />,
};

const ROLE_DEFAULT_LABELS: Record<Role, string> = {
  armateur: "Espace armateur",
  chargeur: "Espace chargeur",
  passager: "Espace passager",
};

const ROLE_ORDER: Role[] = ["armateur", "chargeur", "passager"];

interface PortCommunitySystemPanelProps {
  dashboard?: PCSDashboard | null;
}

export default function PortCommunitySystemPanel({
  dashboard,
}: PortCommunitySystemPanelProps) {
  const [role, setRole] = useState<Role>("armateur");
  const content = useMemo(
    () =>
      dashboard?.roles?.[role] ?? {
        label: ROLE_DEFAULT_LABELS[role],
        kpis: [],
        workflow: [],
      },
    [dashboard, role]
  );

  return (
    <section className="card-institutional p-6 md:p-8 border border-cyan-100">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold text-cyan-700">
            Port Community System
          </p>
          <h2 className="text-2xl font-extrabold text-pabps-navy-800 mt-1">
            Dashboard interopérable
          </h2>
          <p className="text-sm text-pabps-gray-600 mt-1">
            Échanges de données unifiés entre Douane, PABPS, CFCO et opérateurs.
          </p>
          {!dashboard?.is_live && (
            <p className="text-xs text-amber-700 mt-2">
              Données opérationnelles en attente de publication CMS.
            </p>
          )}
        </div>
        <div className="inline-flex rounded-xl border border-cyan-200 bg-white p-1">
          {ROLE_ORDER.map((item) => (
            <button
              key={item}
              onClick={() => setRole(item)}
              className={`px-3 py-1.5 text-xs sm:text-sm rounded-lg font-semibold transition-colors ${
                role === item
                  ? "bg-cyan-600 text-white"
                  : "text-cyan-800 hover:bg-cyan-50"
              }`}
            >
              {dashboard?.roles?.[item]?.label ?? ROLE_DEFAULT_LABELS[item]}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-xl border border-cyan-100 bg-cyan-50/40 p-5">
          <div className="inline-flex items-center gap-2 text-cyan-800 font-semibold mb-4">
            {ROLE_ICONS[role]}
            {content.label}
          </div>
          {content.workflow.length > 0 ? (
            <ol className="space-y-3">
              {content.workflow.map((step, index) => (
                <li
                  key={step}
                  className="flex items-start gap-3 text-sm text-pabps-gray-700"
                >
                  <span className="w-6 h-6 rounded-full bg-cyan-600 text-white text-xs font-bold inline-flex items-center justify-center flex-shrink-0">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-pabps-gray-600">
              Aucun workflow publié pour ce profil.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-cyan-100 bg-white p-5">
          <div className="inline-flex items-center gap-2 text-pabps-navy-800 font-semibold mb-4">
            <ArrowRightLeft className="w-4 h-4" />
            KPIs opérationnels
          </div>
          {content.kpis.length > 0 ? (
            <div className="space-y-3">
              {content.kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-lg border border-pabps-gray-100 bg-pabps-gray-50 p-3"
                >
                  <div className="text-xs uppercase tracking-wide text-pabps-gray-500">
                    {kpi.label}
                  </div>
                  <div className="text-xl font-extrabold text-cyan-700">
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-pabps-gray-600">
              Aucun KPI publié pour ce profil.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
