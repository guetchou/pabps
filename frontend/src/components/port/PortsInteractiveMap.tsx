"use client";

// =============================================================================
// PABPS — Carte interactive des ports — Design institutionnel moderne
// =============================================================================

import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, ArrowRight, Layers } from "lucide-react";
import type { PortSiteListItem } from "@/types";

type MappedPort = PortSiteListItem & { x: number; y: number };

interface PortsInteractiveMapProps {
  sites: PortSiteListItem[];
}

const PORT_TYPE_COLOR: Record<string, string> = {
  fluvial:    "#B8860B",
  secondaire: "#1565C0",
  terminal:   "#0d9488",
};

export default function PortsInteractiveMap({ sites }: PortsInteractiveMapProps) {
  const mappedPorts = useMemo<MappedPort[]>(() => {
    const candidates = sites.filter(
      (s) => typeof s.coordinates_lat === "number" && typeof s.coordinates_lng === "number"
    );
    if (candidates.length === 0) return [];

    const lats = candidates.map((s) => s.coordinates_lat as number);
    const lngs = candidates.map((s) => s.coordinates_lng as number);
    const minLat = Math.min(...lats), maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
    const latSpan = maxLat - minLat || 1;
    const lngSpan = maxLng - minLng || 1;

    return candidates.map((s) => ({
      ...s,
      x: 8 + ((s.coordinates_lng as number - minLng) / lngSpan) * 84,
      y: 10 + ((maxLat - (s.coordinates_lat as number)) / latSpan) * 80,
    }));
  }, [sites]);

  const [activeSlug, setActiveSlug] = useState<string>(mappedPorts[0]?.slug ?? "");
  const active = mappedPorts.find((s) => s.slug === activeSlug) ?? mappedPorts[0] ?? null;

  if (mappedPorts.length === 0) return null;

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm">

      {/* En-tête */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 rounded-full bg-pabps-navy" />
          <div>
            <h2 className="font-bold text-slate-900 text-base">Réseau portuaire</h2>
            <p className="text-xs text-slate-400 mt-0.5">{mappedPorts.length} sites avec coordonnées GPS</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-4">
          {[
            { label: "Port fluvial",    color: PORT_TYPE_COLOR.fluvial    },
            { label: "Port secondaire", color: PORT_TYPE_COLOR.secondaire },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: l.color }} />
              <span className="text-xs text-slate-500 font-medium">{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Corps */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px]">

        {/* Carte */}
        <div
          className="relative h-[340px] lg:h-[380px]"
          style={{ background: "linear-gradient(160deg,#EFF6FF 0%,#E0F2FE 50%,#ECFDF5 100%)" }}
        >
          <div className="absolute inset-0 pointer-events-none opacity-30"
            style={{ backgroundImage: "linear-gradient(rgba(100,116,139,0.2) 1px,transparent 1px),linear-gradient(90deg,rgba(100,116,139,0.2) 1px,transparent 1px)", backgroundSize: "40px 40px" }} />

          <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full pointer-events-none" aria-hidden>
            <path
              d="M3,85 C12,68 22,76 35,58 C45,43 55,50 68,35 C78,24 88,18 97,8"
              fill="none"
              stroke="rgba(14,116,144,0.35)"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <text x="18" y="80" fontSize="3" fill="rgba(14,116,144,0.5)" fontStyle="italic" transform="rotate(-22, 18, 80)">
              Fleuve Congo
            </text>
          </svg>

          {mappedPorts.map((port) => {
            const isActive = port.slug === activeSlug;
            const color = PORT_TYPE_COLOR[port.port_type] ?? "#1565C0";
            return (
              <button
                key={port.slug}
                type="button"
                onMouseEnter={() => setActiveSlug(port.slug)}
                onFocus={() => setActiveSlug(port.slug)}
                onClick={() => setActiveSlug(port.slug)}
                aria-label={`Sélectionner ${port.title}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 group"
                style={{ left: `${port.x}%`, top: `${port.y}%` }}
              >
                {isActive && (
                  <span
                    className="absolute inset-0 -m-2 rounded-full animate-ping opacity-30"
                    style={{ background: color }}
                  />
                )}
                <span
                  className="relative block rounded-full border-2 border-white shadow-md transition-all duration-200"
                  style={{
                    background: color,
                    width:  isActive ? "16px" : "12px",
                    height: isActive ? "16px" : "12px",
                  }}
                />
                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 whitespace-nowrap bg-slate-900 text-white text-[10px] font-semibold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity shadow-lg">
                  {port.title}
                </span>
              </button>
            );
          })}

          <div className="absolute bottom-3 right-3 opacity-20">
            <Layers className="w-6 h-6 text-slate-600" />
          </div>
        </div>

        {/* Panel info */}
        {active && (
          <div className="flex flex-col border-t lg:border-t-0 lg:border-l border-slate-100 bg-white">
            <div className="px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2 mb-3">
                <div
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: PORT_TYPE_COLOR[active.port_type] ?? "#1565C0" }}
                />
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  {active.port_type === "fluvial" ? "Port fluvial" : active.port_type === "secondaire" ? "Port secondaire" : "Terminal"}
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-base leading-snug">{active.title}</h3>
            </div>

            <div className="flex-1 px-5 py-4 space-y-3">
              {active.location && (
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-pabps-gold mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-0.5">Localisation</p>
                    <p className="text-sm text-slate-700 font-medium">{active.location}</p>
                  </div>
                </div>
              )}
              {active.region && (
                <div className="flex items-start gap-2.5">
                  <div className="w-4 flex-shrink-0 flex justify-center mt-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-pabps-gold" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase tracking-wide font-semibold mb-0.5">Région</p>
                    <p className="text-sm text-slate-700 font-medium">{active.region}</p>
                  </div>
                </div>
              )}
              {active.intro_excerpt && (
                <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-3">
                  {active.intro_excerpt}
                </p>
              )}
            </div>

            <div className="px-5 pb-5">
              <Link
                href={`/sites-portuaires/${active.slug}`}
                className="flex items-center justify-between gap-2 bg-pabps-navy hover:bg-pabps-blue-800 text-white font-bold text-sm px-4 py-3 rounded-xl transition-colors w-full"
              >
                Ouvrir la fiche
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
