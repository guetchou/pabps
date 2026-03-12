"use client";

import { useMemo, useState } from "react";
import { Calculator, Leaf } from "lucide-react";

type CargoType = "bois" | "hydrocarbures" | "vivriers" | "divers";

const RATES: Record<CargoType, { quay: number; handling: number; storageDay: number }> = {
  bois: { quay: 6200, handling: 5400, storageDay: 2200 },
  hydrocarbures: { quay: 8400, handling: 6400, storageDay: 2600 },
  vivriers: { quay: 4600, handling: 3900, storageDay: 1700 },
  divers: { quay: 5100, handling: 4300, storageDay: 1900 },
};

const LABELS: Record<CargoType, string> = {
  bois: "Bois",
  hydrocarbures: "Hydrocarbures",
  vivriers: "Produits vivriers",
  divers: "Marchandises diverses",
};

const CURRENCY = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 });

function fmt(value: number): string {
  return `${CURRENCY.format(Math.round(value))} FCFA`;
}

export default function TaxSimulatorCard() {
  const [cargoType, setCargoType] = useState<CargoType>("divers");
  const [tonnage, setTonnage] = useState<number>(120);
  const [storageDays, setStorageDays] = useState<number>(2);
  const [greenMode, setGreenMode] = useState<boolean>(false);

  const result = useMemo(() => {
    const safeTonnage = Math.max(0, tonnage || 0);
    const safeDays = Math.max(0, storageDays || 0);
    const rates = RATES[cargoType];
    const quai = safeTonnage * rates.quay;
    const manutention = safeTonnage * rates.handling;
    const stockage = safeDays * rates.storageDay;
    const dossier = 35000;
    const subtotal = quai + manutention + stockage + dossier;
    const remiseVerte = greenMode ? subtotal * 0.05 : 0;
    const total = subtotal - remiseVerte;

    return { quai, manutention, stockage, dossier, remiseVerte, total };
  }, [cargoType, tonnage, storageDays, greenMode]);

  return (
    <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-6 md:p-8">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest font-semibold text-emerald-700 mb-2">
            Simulateur
          </p>
          <h2 className="text-2xl md:text-3xl font-extrabold text-pabps-navy-800 mb-2">
            Calculateur de taxes portuaires
          </h2>
          <p className="text-sm text-pabps-gray-600">
            Estimation indicative des coûts marchandise. Les barèmes officiels
            publiés restent la référence contractuelle.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-800 bg-emerald-100 border border-emerald-200 rounded-full px-3 py-1.5">
          <Calculator className="w-3.5 h-3.5" />
          Estimation rapide
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] gap-6">
        <div className="space-y-4">
          <div>
            <label className="form-label" htmlFor="cargo_type">Type de marchandise</label>
            <select
              id="cargo_type"
              className="form-input"
              value={cargoType}
              onChange={(e) => setCargoType(e.target.value as CargoType)}
            >
              {Object.entries(LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="form-label" htmlFor="tonnage">Tonnage (tonnes)</label>
            <input
              id="tonnage"
              type="number"
              min={0}
              className="form-input"
              value={tonnage}
              onChange={(e) => setTonnage(Number(e.target.value))}
            />
          </div>

          <div>
            <label className="form-label" htmlFor="storage_days">Jours de stockage</label>
            <input
              id="storage_days"
              type="number"
              min={0}
              className="form-input"
              value={storageDays}
              onChange={(e) => setStorageDays(Number(e.target.value))}
            />
          </div>

          <label className="flex items-start gap-3 p-3 rounded-xl border border-emerald-200 bg-emerald-50/80 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 w-4 h-4 rounded border-pabps-gray-300 text-emerald-700 focus:ring-emerald-600"
              checked={greenMode}
              onChange={(e) => setGreenMode(e.target.checked)}
            />
            <span className="text-sm text-pabps-gray-700">
              Appliquer la remise opération verte (quai électrifié / procédure
              dématérialisée)
            </span>
          </label>
        </div>

        <div className="rounded-2xl border border-pabps-gray-200 bg-white p-5">
          <h3 className="text-lg font-bold text-pabps-navy-800 mb-4">
            Résultat estimé
          </h3>
          <div className="space-y-2.5 text-sm">
            <Row label="Redevance de quai" value={fmt(result.quai)} />
            <Row label="Manutention" value={fmt(result.manutention)} />
            <Row label="Stockage" value={fmt(result.stockage)} />
            <Row label="Frais de dossier" value={fmt(result.dossier)} />
            {result.remiseVerte > 0 && (
              <Row
                label="Remise verte"
                value={`- ${fmt(result.remiseVerte)}`}
                accent="text-emerald-700"
                icon={<Leaf className="w-3.5 h-3.5" />}
              />
            )}
          </div>
          <div className="border-t border-pabps-gray-200 mt-4 pt-4 flex items-center justify-between">
            <span className="text-base font-bold text-pabps-navy-800">Total estimatif</span>
            <span className="text-xl font-extrabold text-pabps-blue-800">{fmt(result.total)}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function Row({
  label,
  value,
  accent,
  icon,
}: {
  label: string;
  value: string;
  accent?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className={`text-pabps-gray-600 inline-flex items-center gap-1.5 ${accent ?? ""}`}>
        {icon}
        {label}
      </span>
      <span className={`font-semibold text-pabps-navy-800 ${accent ?? ""}`}>{value}</span>
    </div>
  );
}
