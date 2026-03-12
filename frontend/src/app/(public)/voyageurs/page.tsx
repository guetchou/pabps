import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CircleAlert,
  MapPinned,
  Ship,
  Waves,
} from "lucide-react";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import {
  getPortSites,
  getHydrologyVigilance,
  getStandardPage,
  getVesselMovements,
} from "@/lib/api";
import LiveFluvialMiniMap from "@/components/voyageurs/LiveFluvialMiniMap";
import TravelerQuickSearch from "@/components/voyageurs/TravelerQuickSearch";
import { stripHtml } from "@/lib/utils";
import type { PortSiteListItem, StandardPage, VesselMovement } from "@/types";

export const revalidate = 60;

const QUICK_LINKS = [
  {
    title: "Voir mon terminal",
    desc: "Retrouver l'acces, les zones d'attente et les repères avant presentation.",
    href: "/voyageurs/terminaux-passagers",
    tone: "cyan",
  },
  {
    title: "Verifier mes formalites",
    desc: "Controlez les documents a preparer avant l'embarquement.",
    href: "/voyageurs/formalites-embarquement",
    tone: "emerald",
  },
  {
    title: "Suivre mon bateau",
    desc: "Basculer vers le suivi detaille des liaisons et des alertes.",
    href: "#suivi",
    tone: "slate",
  },
  {
    title: "Voir les horaires",
    desc: "Consulter les prochains departs et arrivees voyageurs.",
    href: "#horaires",
    tone: "amber",
  },
] as const;

const TRAVELER_SERVICES = [
  {
    title: "Assistance voyageurs",
    href: "/contact",
  },
  {
    title: "Accessibilite et handicap",
    href: "/voyageurs/accessibilite",
  },
  {
    title: "Familles et enfants",
    href: "/voyageurs/enregistrement",
  },
  {
    title: "Objets perdus",
    href: "/contact",
  },
  {
    title: "Securite et conseils",
    href: "/voyageurs/securite",
  },
] as const;

const PREPARE_CARDS = [
  {
    title: "Formalites",
    description: "Documents requis, controles et consignes avant presentation au terminal.",
    href: "/voyageurs/formalites-embarquement",
  },
  {
    title: "Documents requis",
    description: "Verifier en amont les justificatifs a preparer selon votre liaison.",
    href: "/voyageurs/formalites-embarquement",
  },
  {
    title: "Bagages",
    description: "Consignes, restrictions et recommandations pratiques avant le depart.",
    href: "/voyageurs/bagages",
  },
  {
    title: "Conseils voyageurs",
    description: "Enregistrement, accessibilite et securite passagers en un seul parcours.",
    href: "/voyageurs/enregistrement",
  },
] as const;

const TERMINAL_CARDS = [
  {
    title: "Acces terminal",
    description: "Identifier le bon point d'arrivee et anticiper les controles.",
    href: "/voyageurs/terminaux-passagers",
  },
  {
    title: "Transport et stationnement",
    description: "Preparer l'arrivee et le depot avant presentation au quai.",
    href: "/voyageurs/terminaux-passagers",
  },
  {
    title: "Zones d'attente",
    description: "Retrouver les espaces de presentation et d'orientation voyageurs.",
    href: "/voyageurs/terminaux-passagers",
  },
  {
    title: "Services sur site",
    description: "Acceder aux reperes utiles avant l'embarquement.",
    href: "/voyageurs/terminaux-passagers",
  },
] as const;

const TERMINAL_STEPS = [
  {
    step: "01",
    title: "Arrivee au terminal",
    description: "Acces principal, depot et presentation initiale.",
  },
  {
    step: "02",
    title: "Controle et verification",
    description: "Presentation des documents et orientation vers la bonne file.",
  },
  {
    step: "03",
    title: "Attente et information",
    description: "Zone d'attente, appels de rotation et consignes d'embarquement.",
  },
  {
    step: "04",
    title: "Embarquement",
    description: "Acces au quai et progression vers la passerelle voyageurs.",
  },
] as const;

const MAIN_CARD_CLASS =
  "rounded-[2rem] border border-slate-200 bg-white shadow-[0_18px_45px_rgba(15,23,42,0.06)]";
const SUB_CARD_CLASS =
  "rounded-[1.5rem] border border-slate-200 bg-white shadow-[0_10px_24px_rgba(15,23,42,0.05)]";

function formatTime(value: string | null): string {
  if (!value) return "--:--";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value.slice(11, 16) || value;
  }

  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatShortDate(value: string | null): string {
  if (!value) return "Aujourd'hui";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Aujourd'hui";

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

function getMovementDateTime(movement: VesselMovement): string | null {
  if (movement.board_view === "arrival") {
    return (
      movement.actual_arrival ||
      movement.estimated_arrival ||
      movement.scheduled_arrival ||
      movement.actual_departure ||
      movement.estimated_departure ||
      movement.scheduled_departure
    );
  }

  return (
    movement.actual_departure ||
    movement.estimated_departure ||
    movement.scheduled_departure ||
    movement.actual_arrival ||
    movement.estimated_arrival ||
    movement.scheduled_arrival
  );
}

function getMovementTime(movement: VesselMovement): string {
  return formatTime(getMovementDateTime(movement));
}

function getMovementTerminal(movement: VesselMovement): string {
  return movement.departure_port || movement.arrival_port || "Terminal voyageurs";
}

function getMovementStatus(movement: VesselMovement): string {
  return movement.commercial_status_label || movement.status_label || "Programme";
}

function getMovementStatusClass(movement: VesselMovement): string {
  if (movement.alert_level === "urgent") {
    return "bg-red-100 text-red-700";
  }
  if (movement.commercial_status === "retarde" || movement.alert_level === "attention") {
    return "bg-amber-100 text-amber-700";
  }
  if (movement.commercial_status === "embarquement_en_cours") {
    return "bg-cyan-100 text-cyan-800";
  }
  return "bg-slate-100 text-slate-700";
}

function getMovementBoardViewClass(movement: VesselMovement): string {
  if (movement.board_view === "arrival") {
    return "border-emerald-300 bg-emerald-50 text-emerald-800";
  }

  return "border-cyan-300 bg-cyan-50 text-cyan-800";
}

function getMovementTrackingHref(movement: VesselMovement): string {
  const params = new URLSearchParams();

  if (movement.id) {
    params.set("movement", String(movement.id));
  }

  if (movement.route) {
    params.set("route", movement.route);
  }

  const query = params.toString();
  return query ? `/suivi-bateaux?${query}` : "/suivi-bateaux";
}

function getUpcomingDeparture(movements: VesselMovement[]): VesselMovement | null {
  return (
    movements.find(
      (movement) =>
        movement.board_view === "departure" &&
        movement.commercial_status !== "annule" &&
        movement.status !== "termine"
    ) ||
    movements.find((movement) => movement.board_view === "departure") ||
    movements[0] ||
    null
  );
}

function getQuickLinkTone(tone: "cyan" | "emerald" | "slate" | "amber"): string {
  switch (tone) {
    case "cyan":
      return "border-cyan-200 bg-[linear-gradient(180deg,#ffffff_0%,#eff8fb_100%)]";
    case "emerald":
      return "border-emerald-200 bg-[linear-gradient(180deg,#ffffff_0%,#eff7f1_100%)]";
    case "amber":
      return "border-amber-200 bg-[linear-gradient(180deg,#ffffff_0%,#fbf5e8_100%)]";
    default:
      return "border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f7f8f9_100%)]";
  }
}

function getTravelerMovements(movements: VesselMovement[]): VesselMovement[] {
  return movements
    .filter((movement) => movement.service_mode === "passagers" || movement.service_mode === "mixte")
    .sort((a, b) => {
      const aTime = getMovementDateTime(a);
      const bTime = getMovementDateTime(b);
      if (!aTime && !bTime) return 0;
      if (!aTime) return 1;
      if (!bTime) return -1;
      return new Date(aTime).getTime() - new Date(bTime).getTime();
    });
}

function getHeroTitle(page: StandardPage): string {
  return page.title.toLowerCase() === "voyageurs" ? "Espace Voyageur" : page.title;
}

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("voyageurs");
  return {
    title: page?.title ?? "Espace Voyageur",
    description:
      page?.search_description ||
      stripHtml(page?.intro ?? "") ||
      "Horaires, suivi des bateaux, formalites, terminaux et services utiles pour les voyageurs du PABPS.",
  };
}

export default async function VoyageursPage() {
  const [page, allMovements, hydrology, portSites] = await Promise.all([
    getStandardPage("voyageurs"),
    getVesselMovements().catch(() => []),
    getHydrologyVigilance().catch(() => null),
    getPortSites().catch(() => [] as PortSiteListItem[]),
  ]);

  if (!page) notFound();

  const travelerMovements = getTravelerMovements(allMovements);
  const departures = travelerMovements.slice(0, 3);
  const nextDeparture = getUpcomingDeparture(travelerMovements);
  const liveVessels = travelerMovements.filter((movement) => movement.status !== "termine").length;
  const primaryStation = hydrology?.stations[0] ?? null;
  const hasHydroAlert = hydrology?.stations.some((station) => station.status !== "normal") ?? false;
  const hasMovementAlert = travelerMovements.some(
    (movement) => movement.alert_level === "urgent" || movement.alert_level === "attention"
  );

  const alertMessage = hasHydroAlert
    ? "Prevoir une arrivee anticipee au terminal en raison d'une vigilance hydrologique."
    : hasMovementAlert
      ? "Des ajustements de rotation sont signales sur certaines traversees voyageurs."
      : "Conditions normales de circulation voyageurs sur les liaisons publiees.";

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7f4ec_0%,#edf4ef_42%,#f5f7f2_100%)] text-slate-900">
      <section className="border-b border-slate-300 bg-[#f8f5ee]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">PABPS</p>
            <h1 className="text-xl font-bold">{getHeroTitle(page)}</h1>
          </div>
          <nav className="hidden gap-6 text-sm font-medium lg:flex">
            <a href="#preparer" className="transition hover:text-cyan-700">Preparer ma traversee</a>
            <a href="#horaires" className="transition hover:text-cyan-700">Horaires</a>
            <a href="#suivi" className="transition hover:text-cyan-700">Suivi des bateaux</a>
            <a href="#terminaux" className="transition hover:text-cyan-700">Terminaux</a>
            <a href="#services" className="transition hover:text-cyan-700">Services voyageurs</a>
          </nav>
        </div>
      </section>

      <main>
        <section className="relative overflow-hidden border-b border-slate-200 bg-[#f8f5ee]">
          <div className="absolute inset-x-0 top-0 h-24 bg-[linear-gradient(180deg,rgba(8,145,178,0.08),transparent)]" />
          <div className="absolute right-0 top-0 hidden h-full w-[34rem] bg-[radial-gradient(circle_at_top_right,rgba(4,120,87,0.12),transparent_62%)] lg:block" />
          <div className="absolute bottom-0 left-0 h-40 w-full bg-[linear-gradient(180deg,transparent,rgba(255,255,255,0.55))]" />
          <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-16 lg:grid-cols-[1.15fr_0.85fr] lg:py-24">
            <div>
              <span className="inline-flex rounded-full border border-cyan-200 bg-white px-3 py-1 text-xs font-medium uppercase tracking-wide text-cyan-800">
                Voyager sur le corridor fluvial
              </span>
              <h2 className="mt-5 max-w-3xl text-4xl font-bold leading-tight text-slate-950 lg:text-5xl">
                Preparez, suivez et gerez votre traversee depuis une interface claire et utile.
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-700 lg:text-lg">
                {stripHtml(page.intro) ||
                  "L'espace Voyageur du PABPS centralise les horaires, les formalites, les terminaux, les alertes et le suivi des bateaux pour rendre le voyage plus simple, plus previsible et plus securise."}
              </p>
              <div className="mt-8 grid max-w-3xl gap-4 md:grid-cols-3">
                <div className="rounded-[1.4rem] border border-slate-200 bg-white/90 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Prochain depart</p>
                  <p className="mt-2 text-lg font-bold text-slate-950">{nextDeparture ? getMovementTime(nextDeparture) : "--:--"}</p>
                  <p className="mt-1 text-sm text-slate-600">{nextDeparture?.route ?? "Aucune rotation"}</p>
                </div>
                <div className="rounded-[1.4rem] border border-slate-200 bg-white/90 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Traversées actives</p>
                  <p className="mt-2 text-lg font-bold text-slate-950">{liveVessels}</p>
                  <p className="mt-1 text-sm text-slate-600">Mouvements voyageurs suivis en ce moment</p>
                </div>
                <div className="rounded-[1.4rem] border border-slate-200 bg-white/90 px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Niveau du fleuve</p>
                  <p className="mt-2 text-lg font-bold text-slate-950">{primaryStation ? `${primaryStation.level.toFixed(1)} m` : "--"}</p>
                  <p className="mt-1 text-sm text-slate-600">{primaryStation?.station ?? "Station principale"}</p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={nextDeparture ? getMovementTrackingHref(nextDeparture) : "#horaires"}
                  className="rounded-2xl bg-cyan-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-cyan-800"
                >
                  Suivre mon prochain depart
                </Link>
                <Link
                  href="/voyageurs/terminaux-passagers"
                  className="rounded-2xl border border-emerald-200 bg-white/85 px-5 py-3 text-sm font-semibold text-emerald-900 transition hover:bg-white"
                >
                  Voir mon terminal
                </Link>
              </div>
            </div>

            <div className="grid gap-5">
              <div className={`${MAIN_CARD_CLASS} overflow-hidden`}>
                <div className="border-b border-slate-200 bg-[linear-gradient(180deg,#f3faf7_0%,#ffffff_100%)] px-5 py-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">
                    Mon prochain depart
                  </p>
                  <p className="mt-2 text-base font-semibold text-slate-950">
                    {nextDeparture ? nextDeparture.route : "Aucune traversee publiee"}
                  </p>
                </div>
                {nextDeparture ? (
                  <div className="grid gap-4 p-5">
                    <div className="grid gap-4 sm:grid-cols-[1fr_128px]">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getMovementStatusClass(nextDeparture)}`}>
                            {getMovementStatus(nextDeparture)}
                          </span>
                          <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                            {getMovementTerminal(nextDeparture)} · {nextDeparture.board_view_label}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-6 text-slate-700">
                          {nextDeparture.status_note || "Consultez le suivi pour verifier l'etat exact de la rotation."}
                        </p>
                      </div>
                      <div className="rounded-[1.4rem] border border-slate-200 bg-[linear-gradient(180deg,#fbf7ec_0%,#ffffff_100%)] px-4 py-4 text-center">
                        <p className="text-3xl font-bold tracking-tight text-slate-950">{getMovementTime(nextDeparture)}</p>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                          {formatShortDate(getMovementDateTime(nextDeparture))}
                        </p>
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Link
                        href="/voyageurs/terminaux-passagers"
                        className="rounded-[1.2rem] border border-slate-200 bg-[#f7fbfd] px-4 py-3 text-sm font-semibold text-slate-900 transition hover:border-cyan-300"
                      >
                        Voir mon terminal
                      </Link>
                      <Link
                        href="/voyageurs/formalites-embarquement"
                        className="rounded-[1.2rem] border border-slate-200 bg-[#f3faf7] px-4 py-3 text-sm font-semibold text-slate-900 transition hover:border-emerald-300"
                      >
                        Verifier mes formalites
                      </Link>
                    </div>
                    <Link
                      href={getMovementTrackingHref(nextDeparture)}
                      className="inline-flex items-center justify-center rounded-2xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
                    >
                      Suivre mon bateau
                    </Link>
                  </div>
                ) : (
                  <p className="p-5 text-sm leading-6 text-slate-600">
                    Aucun depart voyageurs n'est encore publie. Utilisez le suivi complet pour consulter
                    toutes les rotations.
                  </p>
                )}
              </div>

              <div className={`${MAIN_CARD_CLASS} overflow-hidden`}>
                <div className="border-b border-slate-200 bg-[linear-gradient(180deg,#f2f8fb_0%,#ffffff_100%)] px-5 py-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">Recherche rapide</p>
                  <p className="mt-2 text-base font-semibold text-slate-950">Trouver ma traversee</p>
                </div>
                <div className="p-5">
                  <TravelerQuickSearch movements={travelerMovements} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-12 lg:py-16">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
              Que faire maintenant ?
            </p>
            <h3 className="mt-2 text-2xl font-bold text-slate-950">
              Les actions essentielles pour avancer sans hesitation
            </h3>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600">
              <CircleAlert className="h-4 w-4 text-cyan-700" />
              Hub voyageurs pensé pour agir vite
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className={`${SUB_CARD_CLASS} ${getQuickLinkTone(item.tone)} p-5 transition hover:-translate-y-1 hover:border-cyan-300 hover:shadow-[0_14px_28px_rgba(15,23,42,0.09)]`}
              >
                <div className="mb-5 h-1.5 w-14 rounded-full bg-slate-900/10" />
                <h3 className="text-base font-semibold text-slate-950">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">{item.desc}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700">
                  Acceder
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section id="horaires" className="mx-auto max-w-7xl px-6 py-8 lg:py-12">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className={`${MAIN_CARD_CLASS} overflow-hidden`}>
              <div className="bg-[linear-gradient(180deg,#ffffff_0%,#fbf7ec_100%)] px-6 py-6">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                    Horaires et traversees
                  </p>
                  <h3 className="mt-2 text-2xl font-bold">Prochains mouvements voyageurs</h3>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Lecture rapide des prochaines liaisons publiees, avec mouvement, horaire et statut
                    d'exploitation.
                  </p>
                </div>
                <Link
                  href="/suivi-bateaux"
                  className="rounded-2xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:border-cyan-700 hover:text-cyan-700"
                >
                  Voir tout
                </Link>
              </div>
              </div>

              {departures.length > 0 ? (
                <>
                  <div className="px-6 pb-6">
                  <div className="mt-5 overflow-hidden rounded-[1.4rem] border border-slate-200 bg-white">
                    <table className="hidden min-w-full table-fixed lg:table">
                      <thead className="border-b border-slate-200 bg-[#f8f5ee]">
                        <tr className="text-left text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                          <th className="px-5 py-3">Liaison</th>
                          <th className="px-4 py-3">Mouvement</th>
                          <th className="px-4 py-3">Horaire</th>
                          <th className="px-4 py-3">Statut</th>
                          <th className="px-5 py-3 text-right">Suivi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {departures.map((trip) => (
                          <tr
                            key={trip.id}
                            className="border-b border-slate-200 last:border-b-0 transition hover:bg-[#f7fbfd]"
                          >
                            <td className="px-5 py-4 align-middle">
                              <p className="font-semibold text-slate-950">{trip.route}</p>
                            </td>
                            <td className="px-4 py-4 align-middle">
                              <div className="flex items-center gap-3">
                                <span
                                  className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${getMovementBoardViewClass(trip)}`}
                                >
                                  {trip.board_view_label}
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-medium text-slate-900">{getMovementTerminal(trip)}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 align-middle">
                              <p className="text-lg font-bold tracking-tight text-slate-950">{getMovementTime(trip)}</p>
                              <p className="text-xs font-medium text-slate-500">{formatShortDate(getMovementDateTime(trip))}</p>
                            </td>
                            <td className="px-4 py-4 align-middle">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getMovementStatusClass(trip)}`}
                              >
                                {getMovementStatus(trip)}
                              </span>
                            </td>
                            <td className="px-5 py-4 align-middle text-right">
                              <Link
                                href={getMovementTrackingHref(trip)}
                                className="text-sm font-semibold text-cyan-700 transition hover:text-cyan-800"
                              >
                                Ouvrir
                              </Link>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="divide-y divide-slate-200 lg:hidden">
                      {departures.map((trip) => (
                        <Link
                          key={trip.id}
                          href={getMovementTrackingHref(trip)}
                          className="block px-4 py-4 transition hover:bg-[#f7fbfd]"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-950">{trip.route}</p>
                              <p className="mt-1 text-sm text-slate-600">{getMovementTerminal(trip)}</p>
                            </div>
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] ${getMovementBoardViewClass(trip)}`}
                            >
                              {trip.board_view_label}
                            </span>
                          </div>
                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div>
                              <p className="text-lg font-bold tracking-tight text-slate-950">{getMovementTime(trip)}</p>
                              <p className="text-xs font-medium text-slate-500">{formatShortDate(getMovementDateTime(trip))}</p>
                            </div>
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getMovementStatusClass(trip)}`}
                            >
                              {getMovementStatus(trip)}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                  </div>
                </>
              ) : (
                <div className="px-6 pb-6">
                <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
                  Aucun mouvement voyageurs n'est publie pour le moment.
                </div>
                </div>
              )}
            </div>

            <div className={`${MAIN_CARD_CLASS} overflow-hidden`}>
              <div className="bg-[linear-gradient(180deg,#f3faf7_0%,#ffffff_100%)] px-6 py-6">
                <div className="flex items-center gap-3">
                  <Ship className="h-5 w-5 text-emerald-700" />
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">
                    Informations en direct
                  </p>
                </div>
              </div>
              <div className="grid gap-4 p-6">
                <Link
                  href="/suivi-bateaux"
                  className="block rounded-[1.5rem] border border-cyan-200 bg-[linear-gradient(180deg,#ffffff_0%,#eef7fb_100%)] p-4 transition hover:border-cyan-400 hover:bg-[#e7f5fb]"
                >
                  <p className="text-sm font-medium text-slate-700">Bateaux voyageurs actifs</p>
                  <p className="mt-2 text-3xl font-bold text-slate-950">{liveVessels}</p>
                </Link>
                <Link
                  href="/port-data"
                  className="block rounded-[1.5rem] border border-emerald-200 bg-[linear-gradient(180deg,#ffffff_0%,#eef6f1_100%)] p-4 transition hover:border-emerald-400 hover:bg-[#e8f3ec]"
                >
                  <p className="text-sm font-medium text-slate-700">Niveau du fleuve</p>
                  <p className="mt-2 text-3xl font-bold text-slate-950">
                    {primaryStation ? `${primaryStation.level.toFixed(1)} m` : "--"}
                  </p>
                </Link>
                <Link
                  href="/suivi-bateaux"
                  className="block rounded-[1.5rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8f5ee_100%)] p-4 transition hover:border-slate-400 hover:bg-[#f4f0e6]"
                >
                  <div className="flex items-center gap-2">
                    <Waves className="h-4 w-4 text-amber-700" />
                    <p className="text-sm font-semibold text-slate-900">Point de vigilance</p>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{alertMessage}</p>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="suivi" className="mx-auto max-w-7xl px-6 py-8 lg:py-12">
          <div className={`${MAIN_CARD_CLASS} overflow-hidden`}>
            <div className="border-b border-slate-200 bg-[linear-gradient(180deg,#f2f8fb_0%,#ffffff_100%)] px-6 py-6 lg:px-8">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-3xl">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-800">
                    Suivi des bateaux
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-950">
                    Acceder au suivi fluvial de votre traversee
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-700">
                    Cette page voyageurs ne remplace pas le tableau de suivi. Elle vous donne un
                    point d'entree simple vers le suivi detaille des liaisons, des horaires estimes
                    et des statuts recents de navigation.
                  </p>
                </div>
                <Link
                  href="/suivi-bateaux"
                  className="inline-flex rounded-2xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-900"
                >
                  Ouvrir le suivi live
                </Link>
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  "Heure estimee de depart ou d'arrivee",
                  "Statut de navigation et embarquement",
                  "Alerte exploitation et perturbations",
                  "Vue consolidee des dessertes voyageurs",
                ].map((item) => (
                  <span
                    key={item}
                    className="inline-flex rounded-full border border-slate-300 bg-[#f8f5ee] px-3 py-1.5 text-xs font-medium text-slate-700"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-4 lg:p-6">
              <LiveFluvialMiniMap movements={travelerMovements} portSites={portSites} embedded />
            </div>
          </div>
        </section>

        <section id="preparer" className="mx-auto max-w-7xl px-6 py-8 lg:py-12">
          <div className={`${MAIN_CARD_CLASS} overflow-hidden`}>
            <div className="bg-[linear-gradient(180deg,#ffffff_0%,#eef7fb_100%)] px-6 py-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                Preparer ma traversee
              </p>
              <h3 className="mt-2 text-2xl font-bold">Toutes les informations utiles avant le depart</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Reduisez les incertitudes avant l'embarquement grace a des contenus structures:
                formalites, documents requis, bagages, enregistrement et conseils pratiques.
              </p>
            </div>
            </div>
            <div className="grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-4 lg:p-8">
              {PREPARE_CARDS.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className={`${SUB_CARD_CLASS} bg-[linear-gradient(180deg,#ffffff_0%,#f8fbfc_100%)] p-5 transition hover:border-cyan-300 hover:shadow-[0_8px_20px_rgba(15,23,42,0.08)]`}
                >
                  <p className="font-semibold text-slate-950">{item.title}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">{item.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section id="terminaux" className="mx-auto max-w-7xl px-6 py-8 lg:py-12">
          <div className={`${MAIN_CARD_CLASS} grid gap-8 p-6 lg:grid-cols-[1fr_1.15fr] lg:p-8`}>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                Terminaux et acces
              </p>
              <h3 className="mt-2 text-2xl font-bold text-slate-950">Repères voyageurs avant l'embarquement</h3>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-700">
                Localisation des terminaux, acces, zones d'attente, points de controle et reperes
                utiles pour fluidifier votre arrivee au port.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {TERMINAL_CARDS.map((item) => (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={`${SUB_CARD_CLASS} bg-[linear-gradient(180deg,#ffffff_0%,#f8f5ee_100%)] p-4 text-sm transition hover:border-cyan-300 hover:bg-white`}
                  >
                    <p className="font-medium text-slate-900">{item.title}</p>
                    <p className="mt-2 leading-6 text-slate-600">{item.description}</p>
                  </Link>
                ))}
              </div>
              <div className="mt-6 rounded-2xl border-l-4 border-l-emerald-700 bg-[#eef6f1] px-5 py-4 text-sm leading-7 text-slate-700">
                Le bon usage de cette rubrique n'est pas seulement de lire un contenu, mais de
                savoir ou se presenter, dans quel ordre et a quel moment.
              </div>
            </div>

            <div className="grid gap-5">
              <div className={`${SUB_CARD_CLASS} bg-[linear-gradient(180deg,#ffffff_0%,#eef7fb_100%)] p-5`}>
                <div className="flex items-start gap-3">
                  <MapPinned className="mt-1 h-6 w-6 text-cyan-700" />
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700">
                      Parcours terminal
                    </p>
                    <p className="mt-2 text-base font-semibold text-slate-950">
                      Lecture simple du chemin voyageur
                    </p>
                  </div>
                </div>
                <div className="mt-5 grid gap-3">
                  {TERMINAL_STEPS.map((item) => (
                    <Link
                      key={item.step}
                      href="/voyageurs/terminaux-passagers"
                      className="grid grid-cols-[56px_1fr] gap-4 rounded-2xl border border-slate-300 bg-white px-4 py-4"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-cyan-300 bg-[#eef7fb] text-sm font-semibold text-cyan-800">
                        {item.step}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-950">{item.title}</p>
                        <p className="mt-1 text-sm leading-6 text-slate-700">{item.description}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className={`${SUB_CARD_CLASS} bg-[linear-gradient(180deg,#ffffff_0%,#f8f5ee_100%)] p-5`}>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Repere</p>
                    <p className="mt-2 font-semibold text-slate-950">Gare passagers de Brazzaville</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Priorite</p>
                    <p className="mt-2 font-semibold text-slate-950">Arriver en avance et suivre le balisage terminal</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Acces</p>
                    <p className="mt-2 font-semibold text-slate-950">Orientation, controle, salle d'attente, embarquement</p>
                  </div>
                </div>
                <Link
                  href="/voyageurs/terminaux-passagers"
                  className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-900"
                >
                  Consulter les terminaux
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl px-6 py-8 pb-16 lg:py-12 lg:pb-20">
          <div className={`${MAIN_CARD_CLASS} overflow-hidden`}>
            <div className="bg-[linear-gradient(180deg,#f3faf7_0%,#ffffff_100%)] px-6 py-6 lg:px-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                  Services voyageurs
                </p>
                <h3 className="mt-2 text-2xl font-bold text-slate-950">Un accompagnement pense pour les passagers</h3>
                <p className="mt-3 text-sm leading-6 text-slate-700">
                  L'espace voyageur couvre l'assistance, l'accessibilite, les besoins des familles,
                  la securite et les situations imprevues comme les objets perdus ou les perturbations.
                </p>
              </div>
              <Link
                href="/contact"
                className="rounded-2xl bg-cyan-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-cyan-800"
                >
                  Contacter l'assistance
                </Link>
              </div>
            </div>

            <div className="grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-5 lg:p-8">
              {TRAVELER_SERVICES.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className={`${SUB_CARD_CLASS} bg-[linear-gradient(180deg,#ffffff_0%,#f8f5ee_100%)] p-4 text-sm font-medium text-slate-900 transition hover:border-cyan-300 hover:bg-white`}
                >
                  {item.title}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {page.body && page.body.length > 0 && (
          <section className="mx-auto max-w-7xl px-6 pb-16">
            <div className={`${MAIN_CARD_CLASS} p-6 lg:p-8`}>
              <div className="mb-6 max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-700">
                  Information officielle
                </p>
                <h3 className="mt-2 text-2xl font-bold">Repères complémentaires pour les voyageurs</h3>
              </div>
              <StreamFieldRenderer blocks={page.body} />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
