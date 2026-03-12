import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTender } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import { cn, formatDate } from "@/lib/utils";
import {
  CalendarIcon,
  DownloadIcon,
  TagIcon,
  HashIcon,
  ClockIcon,
} from "lucide-react";

export const revalidate = 3600;

interface Props {
  params: { slug: string };
}

/* ---- Status helpers ---- */
const STATUS_LABELS: Record<string, string> = {
  ouvert: "Ouvert",
  clos: "Clôturé",
  attribue: "Attribué",
  annule: "Annulé",
};

const STATUS_STYLES: Record<string, string> = {
  ouvert: "bg-green-100 text-green-800",
  clos: "bg-pabps-gray-100 text-pabps-gray-600",
  attribue: "bg-pabps-blue-100 text-pabps-blue-800",
  annule: "bg-red-100 text-red-700",
};

function getTenderStatusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status;
}

function getTenderStatusStyle(status: string): string {
  return STATUS_STYLES[status] ?? "bg-pabps-gray-100 text-pabps-gray-600";
}

function isDeadlineClose(deadline: string): boolean {
  const diff =
    new Date(deadline).getTime() - Date.now();
  return diff > 0 && diff < 7 * 24 * 60 * 60 * 1000; // within 7 days
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tender = await getTender(params.slug);
  if (!tender) return { title: "Appel d'offres" };
  return {
    title: `${tender.title} — Appels d'offres`,
    description: tender.reference
      ? `Référence : ${tender.reference} | Catégorie : ${tender.category}`
      : undefined,
  };
}

export default async function TenderDetailPage({ params }: Props) {
  const tender = await getTender(params.slug);
  if (!tender) notFound();

  const statusLabel = getTenderStatusLabel(tender.status);
  const statusStyle = getTenderStatusStyle(tender.status);
  const deadlineClose =
    tender.deadline && tender.status === "ouvert"
      ? isDeadlineClose(tender.deadline)
      : false;

  return (
    <>
      <PageHeader
        title={tender.title}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Appels d'offres", href: "/appels-offres" },
          { label: tender.title, href: `/appels-offres/${tender.slug}` },
        ]}
      />

      <section className="container-site py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {tender.body && tender.body.length > 0 && (
              <StreamFieldRenderer blocks={tender.body} />
            )}

            {/* Documents */}
            {tender.documents && tender.documents.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-lg font-semibold text-pabps-navy-800">
                  Documents à télécharger
                </h2>
                <ul className="space-y-2">
                  {tender.documents.map((doc, index) => {
                    const document = doc.value;
                    if (!document?.url) return null;
                    return (
                    <li key={index}>
                      <Link
                        href={document.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 rounded-lg border border-pabps-gray-200 bg-pabps-gray-50 px-4 py-3 hover:bg-pabps-blue-50 hover:border-pabps-blue-200 transition-colors"
                      >
                        <DownloadIcon className="h-4 w-4 shrink-0 text-pabps-teal-500" />
                        <span className="text-sm font-medium text-pabps-navy-800 hover:text-pabps-blue-700">
                          {document.title ?? document.filename ?? `Document ${index + 1}`}
                        </span>
                      </Link>
                    </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="card-institutional p-6 space-y-5">
              {/* Status badge */}
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-pabps-navy-800 uppercase tracking-wide">
                  Détails
                </h2>
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide",
                    statusStyle
                  )}
                >
                  {statusLabel}
                </span>
              </div>

              <dl className="space-y-3 text-sm">
                {tender.reference && (
                  <div className="flex items-start gap-2">
                    <HashIcon className="h-4 w-4 mt-0.5 shrink-0 text-pabps-gray-400" />
                    <div>
                      <dt className="text-pabps-gray-500">Référence</dt>
                      <dd className="font-mono font-medium text-pabps-navy-800">
                        {tender.reference}
                      </dd>
                    </div>
                  </div>
                )}

                {tender.category && (
                  <div className="flex items-start gap-2">
                    <TagIcon className="h-4 w-4 mt-0.5 shrink-0 text-pabps-gray-400" />
                    <div>
                      <dt className="text-pabps-gray-500">Catégorie</dt>
                      <dd className="text-pabps-navy-800">{tender.category}</dd>
                    </div>
                  </div>
                )}

                {tender.deadline && (
                  <div
                    className={cn(
                      "flex items-start gap-2 rounded-lg p-2 -mx-2",
                      deadlineClose
                        ? "bg-red-50 text-red-700"
                        : "text-pabps-navy-800"
                    )}
                  >
                    {deadlineClose ? (
                      <ClockIcon className="h-4 w-4 mt-0.5 shrink-0 text-red-500" />
                    ) : (
                      <CalendarIcon className="h-4 w-4 mt-0.5 shrink-0 text-pabps-gray-400" />
                    )}
                    <div>
                      <dt
                        className={cn(
                          deadlineClose
                            ? "text-red-600"
                            : "text-pabps-gray-500"
                        )}
                      >
                        Date limite de dépôt
                        {deadlineClose && (
                          <span className="ml-1 font-semibold">
                            — Clôture imminente !
                          </span>
                        )}
                      </dt>
                      <dd className="font-semibold">
                        {formatDate(tender.deadline)}
                      </dd>
                    </div>
                  </div>
                )}

              </dl>
            </div>

            <Link
              href="/appels-offres"
              className="btn-secondary flex items-center gap-2 justify-center w-full"
            >
              ← Retour aux appels d'offres
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
