"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, RadioTower } from "lucide-react";
import type { PortSiteListItem, VesselMovement } from "@/types";

interface LiveFluvialMiniMapProps {
  movements: VesselMovement[];
  portSites: PortSiteListItem[];
  embedded?: boolean;
}

type Point = {
  key: string;
  label: string;
  x: number;
  y: number;
};

type MappedMovement = {
  movement: VesselMovement;
  href: string;
  from: Point;
  to: Point;
};

const SCHEMATIC_PORTS: Record<string, { x: number; y: number }> = {
  "beach brazzaville": { x: 24, y: 76 },
  "gare a passagers de brazzaville": { x: 22, y: 72 },
  "port public de brazzaville": { x: 28, y: 68 },
  "beach ngobila": { x: 34, y: 64 },
  ngabe: { x: 43, y: 56 },
  "port de mossaka": { x: 52, y: 46 },
  mossaka: { x: 52, y: 46 },
  makoua: { x: 62, y: 28 },
  impfondo: { x: 76, y: 14 },
};

function normalizePortName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function getMovementTrackingHref(movement: VesselMovement): string {
  const params = new URLSearchParams();

  if (movement.id) params.set("movement", String(movement.id));
  if (movement.route) params.set("route", movement.route);

  const query = params.toString();
  return query ? `/suivi-bateaux?${query}` : "/suivi-bateaux";
}

function projectRealCoordinates(portSites: PortSiteListItem[]): Map<string, { x: number; y: number }> {
  const withCoords = portSites.filter(
    (site) => typeof site.coordinates_lat === "number" && typeof site.coordinates_lng === "number"
  );
  const projected = new Map<string, { x: number; y: number }>();

  if (withCoords.length === 0) {
    return projected;
  }

  const lats = withCoords.map((site) => site.coordinates_lat as number);
  const lngs = withCoords.map((site) => site.coordinates_lng as number);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = maxLat - minLat || 1;
  const lngSpan = maxLng - minLng || 1;

  for (const site of withCoords) {
    const x = 14 + (((site.coordinates_lng as number) - minLng) / lngSpan) * 72;
    const y = 12 + ((maxLat - (site.coordinates_lat as number)) / latSpan) * 72;
    projected.set(normalizePortName(site.title), { x, y });
    projected.set(normalizePortName(site.location), { x, y });
  }

  return projected;
}

function buildFallbackPoint(portName: string, fallbackIndex: number, fallbackCount: number): Point {
  const ratio = fallbackCount <= 1 ? 0.5 : fallbackIndex / (fallbackCount - 1);
  return {
    key: normalizePortName(portName),
    label: portName,
    x: 22 + ratio * 56,
    y: 74 - ratio * 52,
  };
}

function getStatusClass(movement: VesselMovement): string {
  if (movement.alert_level === "urgent") return "bg-red-100 text-red-700";
  if (movement.commercial_status === "retarde" || movement.alert_level === "attention") {
    return "bg-amber-100 text-amber-700";
  }
  if (movement.commercial_status === "embarquement_en_cours") return "bg-cyan-100 text-cyan-800";
  return "bg-emerald-100 text-emerald-800";
}

function formatTime(value: string | null): string {
  if (!value) return "--:--";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value.slice(11, 16) || value;
  return new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" }).format(date);
}

function getBestTime(movement: VesselMovement): string | null {
  if (movement.board_view === "arrival") {
    return movement.actual_arrival || movement.estimated_arrival || movement.scheduled_arrival;
  }
  return movement.actual_departure || movement.estimated_departure || movement.scheduled_departure;
}

export default function LiveFluvialMiniMap({
  movements,
  portSites,
  embedded = false,
}: LiveFluvialMiniMapProps) {
  const { points, mappedMovements } = useMemo(() => {
    const projectedRealCoords = projectRealCoordinates(portSites);
    const portNames = Array.from(
      new Set(
        movements.flatMap((movement) => [movement.departure_port, movement.arrival_port]).filter(Boolean)
      )
    );

    const fallbackPorts = portNames.filter(
      (name) =>
        !projectedRealCoords.has(normalizePortName(name)) &&
        !SCHEMATIC_PORTS[normalizePortName(name)]
    );

    const pointMap = new Map<string, Point>();

    portNames.forEach((name) => {
      const normalized = normalizePortName(name);
      const realPoint = projectedRealCoords.get(normalized);
      const schematicPoint = SCHEMATIC_PORTS[normalized];
      const fallbackIndex = fallbackPorts.findIndex((item) => item === name);

      const point = realPoint
        ? { key: normalized, label: name, ...realPoint }
        : schematicPoint
          ? { key: normalized, label: name, ...schematicPoint }
          : buildFallbackPoint(name, fallbackIndex, fallbackPorts.length);

      pointMap.set(normalized, point);
    });

    const mapped = movements
      .map((movement) => {
        const from = pointMap.get(normalizePortName(movement.departure_port));
        const to = pointMap.get(normalizePortName(movement.arrival_port));

        if (!from || !to) return null;

        return {
          movement,
          href: getMovementTrackingHref(movement),
          from,
          to,
        } satisfies MappedMovement;
      })
      .filter((item): item is MappedMovement => item !== null);

    return {
      points: Array.from(pointMap.values()),
      mappedMovements: mapped,
    };
  }, [movements, portSites]);

  const [activeId, setActiveId] = useState<number | null>(mappedMovements[0]?.movement.id ?? null);
  const activeMovement =
    mappedMovements.find((item) => item.movement.id === activeId) ?? mappedMovements[0] ?? null;

  if (mappedMovements.length === 0) {
    return (
      <div className={embedded ? "rounded-[1.5rem] border border-slate-300 bg-white p-6" : "rounded-[2rem] border border-slate-300 bg-white p-6 shadow-[0_10px_24px_rgba(15,23,42,0.06)]"}>
        <p className="text-sm font-semibold text-slate-900">Mini-carte fluviale live</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Aucun mouvement exploitable n&apos;est disponible pour afficher le reseau voyageurs.
        </p>
      </div>
    );
  }

  return (
    <div className={embedded ? "overflow-hidden rounded-[1.5rem] border border-slate-300 bg-white" : "overflow-hidden rounded-[2rem] border border-slate-300 bg-white shadow-[0_10px_24px_rgba(15,23,42,0.06)]"}>
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Mini-carte fluviale live</p>
          <p className="text-xs text-slate-500">
            Schema des liaisons actives connecte aux mouvements voyageurs publies
          </p>
        </div>
        <RadioTower className="h-5 w-5 text-cyan-700" />
      </div>

      <div className="grid lg:grid-cols-[1.15fr_0.85fr]">
        <div className="relative h-[340px] border-b border-slate-200 bg-[#eef6f1] lg:border-b-0 lg:border-r">
          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden>
            <path
              d="M16,82 C25,72 34,69 42,59 C49,50 57,46 66,34 C72,26 79,20 86,10"
              fill="none"
              stroke="rgba(8,145,178,0.16)"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M16,82 C25,72 34,69 42,59 C49,50 57,46 66,34 C72,26 79,20 86,10"
              fill="none"
              stroke="rgba(4,120,87,0.55)"
              strokeWidth="1.2"
              strokeDasharray="2.5 3.5"
              strokeLinecap="round"
            />

            {mappedMovements.map((item) => {
              const isActive = item.movement.id === activeMovement?.movement.id;
              const lineColor =
                item.movement.alert_level === "urgent"
                  ? "#b91c1c"
                  : item.movement.alert_level === "attention"
                    ? "#b45309"
                    : item.movement.board_view === "arrival"
                      ? "#047857"
                      : "#0369a1";

              return (
                <line
                  key={item.movement.id}
                  x1={item.from.x}
                  y1={item.from.y}
                  x2={item.to.x}
                  y2={item.to.y}
                  stroke={lineColor}
                  strokeWidth={isActive ? 2.2 : 1.4}
                  strokeOpacity={isActive ? 0.95 : 0.55}
                />
              );
            })}
          </svg>

          {points.map((point) => (
            <button
              key={point.key}
              type="button"
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${point.x}%`, top: `${point.y}%` }}
              onMouseEnter={() => {
                const linkedMovement = mappedMovements.find(
                  (item) => item.from.key === point.key || item.to.key === point.key
                );
                if (linkedMovement) setActiveId(linkedMovement.movement.id);
              }}
              onFocus={() => {
                const linkedMovement = mappedMovements.find(
                  (item) => item.from.key === point.key || item.to.key === point.key
                );
                if (linkedMovement) setActiveId(linkedMovement.movement.id);
              }}
            >
              <span className="block h-3.5 w-3.5 rounded-full border-2 border-white bg-cyan-700 shadow-sm" />
              <span className="mt-2 block whitespace-nowrap rounded-full border border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-800 shadow-sm">
                {point.label}
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-col">
          <div className="border-b border-slate-200 px-5 py-4">
            {activeMovement && (
              <>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-700">
                    Liaison active
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${getStatusClass(activeMovement.movement)}`}
                  >
                    {activeMovement.movement.commercial_status_label || activeMovement.movement.status_label}
                  </span>
                </div>
                <p className="mt-2 text-base font-semibold text-slate-950">{activeMovement.movement.route}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {activeMovement.from.label} vers {activeMovement.to.label}
                </p>
                <p className="mt-3 text-2xl font-bold tracking-tight text-slate-950">
                  {formatTime(getBestTime(activeMovement.movement))}
                </p>
              </>
            )}
          </div>

          <div className="max-h-[220px] flex-1 overflow-y-auto">
            {mappedMovements.map((item) => {
              const isActive = item.movement.id === activeMovement?.movement.id;
              return (
                <button
                  key={item.movement.id}
                  type="button"
                  onMouseEnter={() => setActiveId(item.movement.id)}
                  onFocus={() => setActiveId(item.movement.id)}
                  onClick={() => setActiveId(item.movement.id)}
                  className={`flex w-full items-center justify-between gap-3 border-b border-slate-200 px-5 py-3 text-left transition hover:bg-[#f7fbfd] ${
                    isActive ? "bg-[#f7fbfd]" : "bg-white"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-950">{item.movement.route}</p>
                    <p className="mt-1 truncate text-xs text-slate-500">
                      {item.movement.vessel_name} · {item.movement.board_view_label}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{formatTime(getBestTime(item.movement))}</p>
                </button>
              );
            })}
          </div>

          {activeMovement && (
            <div className="border-t border-slate-200 px-5 py-4">
              <Link
                href={activeMovement.href}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
              >
                Ouvrir dans le suivi
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
