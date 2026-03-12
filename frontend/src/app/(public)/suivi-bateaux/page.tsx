// =============================================================================
// PABPS — Suivi des bateaux — Design panneau aéroport élégant
// =============================================================================

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ChevronRight, Ship } from "lucide-react";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import { getStandardPage, getVesselMovements } from "@/lib/api";
import { cn, stripHtml } from "@/lib/utils";
import type {
  VesselBoardView,
  VesselCommercialStatus,
  VesselMovement,
  VesselStatus,
} from "@/types";

export const revalidate = 60;

// ----- Types ----------------------------------------------------------------

type SearchParams = { view?: VesselBoardView; date?: string; route?: string; movement?: string };
interface PageProps { searchParams: SearchParams }
type StatusDisplay = { label: string; bg: string; text: string; dot: string };

// ----- Statut ---------------------------------------------------------------

function getStatus(m: VesselMovement): StatusDisplay {
  switch (m.commercial_status as Exclude<VesselCommercialStatus, "">) {
    case "embarquement_en_cours": return { label: "Embarquement",        bg: "bg-blue-600",    text: "text-white",       dot: "bg-blue-200"    };
    case "embarquement_ouvert":   return { label: "Embarquement ouvert", bg: "bg-teal-600",    text: "text-white",       dot: "bg-teal-200"    };
    case "embarquement_clos":     return { label: "Embarquement clos",   bg: "bg-emerald-600", text: "text-white",       dot: "bg-emerald-200" };
    case "retarde":               return { label: "Retardé",             bg: "bg-amber-100",   text: "text-amber-800",   dot: "bg-amber-400"   };
    case "annule":                return { label: "Annulé",              bg: "bg-red-100",     text: "text-red-800",     dot: "bg-red-500"     };
    default: break;
  }
  switch (m.status as VesselStatus) {
    case "a_quai":      return { label: "À quai",         bg: "bg-emerald-50",  text: "text-emerald-700", dot: "bg-emerald-500" };
    case "pret_depart": return { label: "Prêt au départ", bg: "bg-sky-50",      text: "text-sky-700",     dot: "bg-sky-500"     };
    case "demarre":
    case "en_route":    return { label: "En route",       bg: "bg-blue-50",     text: "text-blue-700",    dot: "bg-blue-500"    };
    case "arrive":      return { label: "Arrivé",         bg: "bg-slate-100",   text: "text-slate-600",   dot: "bg-slate-400"   };
    case "termine":     return { label: "Terminé",        bg: "bg-slate-50",    text: "text-slate-400",   dot: "bg-slate-300"   };
    default:            return { label: "Prévu",          bg: "bg-slate-50",    text: "text-slate-500",   dot: "bg-slate-300"   };
  }
}

// ----- Utilitaires ----------------------------------------------------------

function fmtTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—"
    : new Intl.DateTimeFormat("fr-CG", { hour: "2-digit", minute: "2-digit", hour12: false }).format(d);
}

function fmtDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? ""
    : new Intl.DateTimeFormat("fr-CG", { day: "numeric", month: "short" }).format(d);
}

function fmtDateValue(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function boardTime(m: VesselMovement) {
  const dep    = m.board_view === "departure";
  const actual = dep ? m.actual_departure    : m.actual_arrival;
  const estim  = dep ? m.estimated_departure : m.estimated_arrival;
  const sched  = dep ? m.scheduled_departure : m.scheduled_arrival;
  const isLate = m.commercial_status === "retarde"
    || (!!estim && !!sched && new Date(estim) > new Date(sched));
  if (actual) return { time: fmtTime(actual), date: fmtDate(actual), isLate: false, scheduledTime: fmtTime(sched) };
  if (estim)  return { time: fmtTime(estim),  date: fmtDate(estim),  isLate,        scheduledTime: fmtTime(sched) };
  return            { time: fmtTime(sched),   date: fmtDate(sched),  isLate: false, scheduledTime: ""             };
}

function refIso(m: VesselMovement): string | null {
  return m.board_view === "departure"
    ? m.actual_departure    || m.estimated_departure || m.scheduled_departure
    : m.actual_arrival      || m.estimated_arrival   || m.scheduled_arrival;
}

function mainPort(m: VesselMovement): string {
  return m.board_view === "departure" ? m.arrival_port : m.departure_port;
}

function sortMovements(items: VesselMovement[]): VesselMovement[] {
  return [...items].sort((a, b) =>
    new Date(refIso(a) || a.updated_at).getTime() -
    new Date(refIso(b) || b.updated_at).getTime()
  );
}

function buildQuery(current: SearchParams, patch: Partial<SearchParams>): string {
  const next = { ...current, ...patch };
  const p = new URLSearchParams();
  if (next.view) p.set("view", next.view);
  if (next.date) p.set("date", next.date);
  if (next.route) p.set("route", next.route);
  if (next.movement) p.set("movement", next.movement);
  const q = p.toString();
  return q ? `/suivi-bateaux?${q}` : "/suivi-bateaux";
}

// ----- Composants -----------------------------------------------------------

function BoardTab({
  href, active, label, count,
}: { href: string; active: boolean; label: string; count?: number }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2 whitespace-nowrap border-b-2 px-6 py-4 text-sm font-bold transition-colors",
        active
          ? "border-pabps-navy text-pabps-navy"
          : "border-transparent text-slate-400 hover:border-slate-300 hover:text-slate-700"
      )}
    >
      {label}
      {count !== undefined && (
        <span className={cn(
          "min-w-[1.25rem] rounded-full px-1.5 py-0.5 text-center text-[10px] font-black leading-none tabular-nums",
          active ? "bg-pabps-navy text-white" : "bg-slate-100 text-slate-500"
        )}>
          {count}
        </span>
      )}
    </Link>
  );
}

function MovementRow({ movement: m }: { movement: VesselMovement }) {
  const bt       = boardTime(m);
  const st       = getStatus(m);
  const isUrgent = m.alert_level === "urgent";
  const isAttn   = m.alert_level === "attention";

  return (
    <details className={cn(
      "group",
      isUrgent ? "bg-red-50/30" : isAttn ? "bg-amber-50/20" : ""
    )}>

      {/* ── Ligne principale ── */}
      <summary className={cn(
        "flex cursor-pointer list-none items-center gap-4 border-b border-slate-100 px-6 py-[1.1rem]",
        "transition-colors [&::-webkit-details-marker]:hidden",
        "group-open:bg-slate-50/70",
        isUrgent ? "hover:bg-red-50/50" : "hover:bg-slate-50/80"
      )}>

        {/* Icône navire */}
        <div className={cn(
          "hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:flex",
          isUrgent ? "bg-red-100 text-red-600" : "bg-slate-100 text-slate-400"
        )}>
          <Ship className="h-4 w-4" />
        </div>

        {/* HEURE + DATE */}
        <div className="w-[4.5rem] shrink-0">
          <p className={cn(
            "text-[1.3rem] font-black leading-none tabular-nums tracking-tight",
            bt.isLate ? "text-amber-500" : "text-slate-900"
          )}>
            {bt.time}
          </p>
          {bt.isLate && bt.scheduledTime && (
            <p className="font-mono text-[10px] text-slate-400 line-through">{bt.scheduledTime}</p>
          )}
          <p className="mt-1 text-[11px] font-medium text-slate-400">{bt.date}</p>
        </div>

        {/* DESTINATION / PROVENANCE */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[1.05rem] font-extrabold uppercase tracking-wide text-slate-900">
            {mainPort(m)}
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-400">
            {m.vessel_name}{m.operator ? ` · ${m.operator}` : ""}
          </p>
        </div>

        {/* STATUT badge — desktop */}
        <span className={cn(
          "hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold sm:inline-flex",
          st.bg, st.text
        )}>
          <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", st.dot)} />
          {st.label}
        </span>

        {/* STATUT dot — mobile */}
        <span className={cn("h-2.5 w-2.5 shrink-0 rounded-full sm:hidden", st.dot)} />

        {/* Chevron expand */}
        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition-transform duration-200 group-open:rotate-90" />
      </summary>

      {/* ── Panneau de détail ── */}
      <div className="border-b border-slate-100 bg-white/80 px-6 py-5 sm:pl-[4.5rem]">

        {/* Statut mobile */}
        <div className="mb-4 sm:hidden">
          <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold", st.bg, st.text)}>
            <span className={cn("h-1.5 w-1.5 rounded-full", st.dot)} />
            {st.label}
          </span>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

          {/* Liaison */}
          <div>
            <p className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Liaison</p>
            <div className="relative flex flex-col gap-1.5 pl-4">
              <div className="absolute bottom-2 left-[5px] top-2 w-px bg-slate-200" />
              <div className="flex items-center gap-2.5">
                <div className={cn(
                  "h-2 w-2 shrink-0 rounded-full ring-2 ring-white",
                  m.board_view === "departure" ? "bg-slate-300" : "bg-pabps-navy"
                )} />
                <span className={cn("text-sm font-semibold",
                  m.board_view === "departure" ? "text-slate-500" : "text-slate-900"
                )}>
                  {m.departure_port}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className={cn(
                  "h-2 w-2 shrink-0 rounded-full ring-2 ring-white",
                  m.board_view === "departure" ? "bg-pabps-navy" : "bg-slate-300"
                )} />
                <span className={cn("text-sm font-semibold",
                  m.board_view === "departure" ? "text-slate-900" : "text-slate-500"
                )}>
                  {m.arrival_port}
                </span>
              </div>
            </div>
          </div>

          {/* Horaires */}
          <div>
            <p className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Horaires</p>
            <div className="space-y-1.5 text-xs">
              {(m.scheduled_departure || m.estimated_departure || m.actual_departure) && (
                <div className="flex items-center gap-3">
                  <span className="w-12 shrink-0 text-slate-400">Départ</span>
                  <span className="font-mono font-bold text-slate-800">
                    {fmtTime(m.actual_departure || m.estimated_departure || m.scheduled_departure)}
                  </span>
                  {m.actual_departure
                    ? <span className="text-[10px] font-semibold text-emerald-600">réel</span>
                    : m.estimated_departure
                    ? <span className="text-[10px] font-semibold text-amber-600">estimé</span>
                    : null}
                </div>
              )}
              {(m.scheduled_arrival || m.estimated_arrival || m.actual_arrival) && (
                <div className="flex items-center gap-3">
                  <span className="w-12 shrink-0 text-slate-400">Arrivée</span>
                  <span className="font-mono font-bold text-slate-800">
                    {fmtTime(m.actual_arrival || m.estimated_arrival || m.scheduled_arrival)}
                  </span>
                  {m.actual_arrival
                    ? <span className="text-[10px] font-semibold text-emerald-600">réelle</span>
                    : m.estimated_arrival
                    ? <span className="text-[10px] font-semibold text-amber-600">estimée</span>
                    : null}
                </div>
              )}
            </div>
          </div>

          {/* Service */}
          <div>
            <p className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Service</p>
            <p className="text-sm font-semibold text-slate-700">
              {m.service_mode === "passagers" ? "Passagers"
                : m.service_mode === "fret" ? "Fret"
                : "Mixte"}
            </p>
            {m.cargo_notes && <p className="mt-1 text-xs text-slate-500">{m.cargo_notes}</p>}
          </div>

          {/* Note opérationnelle */}
          {m.status_note && (
            <div>
              <p className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">Note</p>
              <p className="text-xs leading-relaxed text-slate-600">{m.status_note}</p>
            </div>
          )}
        </div>

        {/* Alerte critique */}
        {isUrgent && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
            <p className="text-xs font-semibold text-red-800">
              Rotation en alerte critique — vérifier avant embarquement.
            </p>
          </div>
        )}
      </div>
    </details>
  );
}

// ----- Métadonnées ----------------------------------------------------------

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("suivi-bateaux");
  return {
    title: page?.title ?? "Départs & Arrivées",
    description: page?.search_description || stripHtml(page?.intro ?? "")
      || "Départs et arrivées des rotations fluviales — Port de Brazzaville.",
  };
}

// ----- Page -----------------------------------------------------------------

export default async function SuiviBateauxPage({ searchParams }: PageProps) {
  const page = await getStandardPage("suivi-bateaux");
  if (!page) notFound();

  const all = await getVesselMovements().catch(() => []);

  // Départs par défaut si aucun onglet sélectionné
  const activeView: VesselBoardView = searchParams.view ?? "departure";

  const filtered = sortMovements(
    all.filter((m) => {
      if (m.board_view !== activeView) return false;
      if (searchParams.date && fmtDateValue(refIso(m)) !== searchParams.date) return false;
      if (searchParams.movement && String(m.id) !== searchParams.movement) return false;
      if (searchParams.route) {
        const query = searchParams.route.toLowerCase();
        const haystack = `${m.route} ${m.departure_port} ${m.arrival_port} ${m.vessel_name}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    })
  );

  const depCount = all.filter((m) => m.board_view === "departure").length;
  const arrCount = all.filter((m) => m.board_view === "arrival").length;
  const urgCount = all.filter((m) => m.alert_level === "urgent").length;

  return (
    <>
      {/* ══════════════════════════════════════════════
          EN-TÊTE COMPACT — style panneau de bord
      ══════════════════════════════════════════════ */}
      <div className="bg-pabps-navy">
        {/* Bandeau tricolore Congo */}
        <div className="flex">
          <span className="h-[3px] flex-1 bg-emerald-500" />
          <span className="h-[3px] flex-1 bg-amber-400" />
          <span className="h-[3px] flex-1 bg-red-500" />
        </div>

        <div className="container-site flex items-center justify-between py-6 md:py-8">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
              <Ship className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold leading-tight text-white md:text-2xl">
                {page.title}
              </h1>
              <p className="text-sm text-white/50">
                Port Autonome de Brazzaville — Beach Brazzaville
              </p>
            </div>
          </div>

          {/* Indicateur temps réel */}
          <div className="hidden items-center gap-2.5 sm:flex">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-xs font-medium text-white/50">Données en direct</span>
          </div>
        </div>

        {/* Fil d'Ariane */}
        <div className="border-t border-white/10">
          <nav
            className="container-site flex items-center gap-1.5 py-2.5 text-xs text-white/40"
            aria-label="Fil d'Ariane"
          >
            <Link href="/" className="transition-colors hover:text-white/70">Accueil</Link>
            <span className="text-white/20">›</span>
            <span className="text-white/60">Trafic fluvial</span>
            <span className="text-white/20">›</span>
            <span className="text-white/60">{page.title}</span>
          </nav>
        </div>
      </div>

      {/* ── Alerte critique globale ── */}
      {urgCount > 0 && (
        <div className="border-b border-red-200 bg-red-50">
          <div className="container-site flex items-center gap-3 py-3 text-sm text-red-800">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-500" />
            <p>
              <span className="font-bold">
                {urgCount} rotation{urgCount > 1 ? "s" : ""} en alerte critique
              </span>
              {" "}— développez la ligne pour les détails.
            </p>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════
          TABLEAU PRINCIPAL — style panneau aéroport
      ══════════════════════════════════════════════ */}
      <section className="bg-slate-50 py-6 md:py-10">
        <div className="container-site">

          {/* Carte principale du tableau */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* ── Barre tabs + filtre date ── */}
            <div className="flex flex-wrap items-stretch justify-between border-b border-slate-200 bg-white">

              {/* Onglets Départs / Arrivées */}
              <nav className="flex" aria-label="Vue du tableau de bord">
                <BoardTab
                  href={buildQuery(searchParams, { view: "departure" })}
                  active={activeView === "departure"}
                  label="Départs"
                  count={depCount}
                />
                <BoardTab
                  href={buildQuery(searchParams, { view: "arrival" })}
                  active={activeView === "arrival"}
                  label="Arrivées"
                  count={arrCount}
                />
              </nav>

              {/* Filtre date */}
              <div className="flex items-center gap-2 px-4 py-2">
                <form method="get" className="flex items-center gap-2">
                  <input type="hidden" name="view" value={activeView} />
                  {searchParams.route && <input type="hidden" name="route" value={searchParams.route} />}
                  {searchParams.movement && <input type="hidden" name="movement" value={searchParams.movement} />}
                  <input
                    type="date"
                    name="date"
                    defaultValue={searchParams.date ?? ""}
                    className="h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 outline-none transition-colors focus:border-pabps-navy"
                  />
                  <button
                    type="submit"
                    className="h-8 rounded-lg bg-pabps-navy px-4 text-xs font-bold text-white transition-colors hover:bg-pabps-navy/90"
                  >
                    Filtrer
                  </button>
                  {searchParams.date && (
                    <Link
                      href={buildQuery(searchParams, { date: undefined })}
                      className="text-xs font-semibold text-slate-400 hover:text-slate-700"
                      aria-label="Effacer le filtre date"
                    >
                      ✕
                    </Link>
                  )}
                </form>
              </div>
            </div>

            {(searchParams.route || searchParams.movement) && (
              <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 bg-sky-50 px-6 py-3 text-xs text-slate-700">
                <span className="font-semibold text-slate-900">Recherche usager active</span>
                {searchParams.route && (
                  <span className="rounded-full border border-sky-200 bg-white px-2.5 py-1 font-medium">
                    {searchParams.route}
                  </span>
                )}
                {searchParams.movement && (
                  <span className="rounded-full border border-sky-200 bg-white px-2.5 py-1 font-medium">
                    Rotation #{searchParams.movement}
                  </span>
                )}
                <Link
                  href={buildQuery(searchParams, { route: undefined, movement: undefined })}
                  className="font-semibold text-pabps-navy hover:underline"
                >
                  Revenir au tableau complet
                </Link>
              </div>
            )}

            {/* ── En-têtes colonnes (desktop) ── */}
            <div className="hidden border-b border-slate-100 bg-slate-50/70 px-6 py-2.5 md:flex md:items-center md:gap-4">
              <div className="h-9 w-9 shrink-0" />
              <div className="w-[4.5rem] shrink-0 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Heure · Date
              </div>
              <div className="flex-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {activeView === "departure" ? "Destination" : "Provenance"} · Navire
              </div>
              <div className="w-40 shrink-0 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Statut
              </div>
              <div className="w-4 shrink-0" />
            </div>

            {/* ── Lignes du tableau ── */}
            {filtered.length === 0 ? (
              <div className="py-20 text-center">
                <Ship className="mx-auto mb-4 h-10 w-10 text-slate-200" />
                <p className="text-sm font-semibold text-slate-400">
                  Aucun mouvement
                  {searchParams.date ? ` pour le ${searchParams.date}` : ""}
                  {searchParams.route ? ` correspondant a ${searchParams.route}` : ""}.
                </p>
                {(searchParams.date || searchParams.route || searchParams.movement) && (
                  <Link
                    href={buildQuery(searchParams, { date: undefined, route: undefined, movement: undefined })}
                    className="mt-3 inline-block text-sm font-semibold text-pabps-navy hover:underline"
                  >
                    Voir tous les mouvements →
                  </Link>
                )}
              </div>
            ) : (
              filtered.map((m) => <MovementRow key={m.id} movement={m} />)
            )}

            {/* ── Pied du tableau ── */}
            {filtered.length > 0 && (
              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/60 px-6 py-3">
                <p className="text-[11px] text-slate-400">
                  {filtered.length} rotation{filtered.length !== 1 ? "s" : ""} affichée{filtered.length !== 1 ? "s" : ""}
                  {searchParams.date ? ` · ${searchParams.date}` : ""}
                  {searchParams.route ? ` · ${searchParams.route}` : ""}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[11px] text-slate-400">
                    Actualisé toutes les 60 secondes
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* ── Note d'information ── */}
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div className="text-sm text-amber-900">
              <p className="font-semibold">Information importante</p>
              <p className="mt-0.5 leading-relaxed text-amber-800/80">
                Ces données sont saisies manuellement par le PABPS et sont indicatives.
                Pour toute urgence, contactez directement la capitainerie ou les services opérationnels.
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ── Contenu CMS ── */}
      {page.body && page.body.length > 0 && (
        <section className="border-t border-slate-100 bg-white py-12">
          <div className="container-site">
            <StreamFieldRenderer blocks={page.body} />
          </div>
        </section>
      )}
    </>
  );
}
