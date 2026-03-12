import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getOfficialText } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import { formatDate } from "@/lib/utils";
import { DownloadIcon, FileTextIcon } from "lucide-react";

export const revalidate = 3600;

interface Props {
  params: { slug: string };
}

const TEXT_TYPES: Record<string, string> = {
  loi: "Loi",
  decret: "Décret",
  arrete: "Arrêté",
  circulaire: "Circulaire",
  convention: "Convention",
  autre: "Autre",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const text = await getOfficialText(params.slug);
  if (!text) return { title: "Texte officiel" };
  return {
    title: `${text.title} — Textes officiels`,
    description: text.reference_number
      ? `${TEXT_TYPES[text.text_type] ?? text.text_type} — Réf. ${text.reference_number}`
      : undefined,
  };
}

export default async function OfficialTextDetailPage({ params }: Props) {
  const text = await getOfficialText(params.slug);
  if (!text) notFound();

  const typeLabel = TEXT_TYPES[text.text_type] ?? text.text_type;

  return (
    <>
      <PageHeader
        title={text.title}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Textes officiels", href: "/textes-officiels" },
          { label: text.title, href: `/textes-officiels/${text.slug}` },
        ]}
      />

      <section className="container-site py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            {text.body && text.body.length > 0 && (
              <StreamFieldRenderer blocks={text.body} />
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="card-institutional p-6 space-y-4">
              <h2 className="text-base font-semibold text-pabps-navy-800 uppercase tracking-wide flex items-center gap-2">
                <FileTextIcon className="h-4 w-4 text-pabps-teal-500" />
                Informations
              </h2>

              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-pabps-gray-500 mb-0.5">Type</dt>
                  <dd className="font-medium text-pabps-navy-800">
                    {typeLabel}
                  </dd>
                </div>

                {text.reference_number && (
                  <div>
                    <dt className="text-pabps-gray-500 mb-0.5">Référence</dt>
                    <dd className="font-mono text-pabps-navy-800">
                      {text.reference_number}
                    </dd>
                  </div>
                )}

                {text.publication_date && (
                  <div>
                    <dt className="text-pabps-gray-500 mb-0.5">Date de publication</dt>
                    <dd className="text-pabps-navy-800">
                      {formatDate(text.publication_date)}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Document download */}
            {text.document && (
              <div className="card-institutional p-6 space-y-3">
                <h2 className="text-base font-semibold text-pabps-navy-800 uppercase tracking-wide">
                  Document
                </h2>
                <Link
                  href={text.document.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary flex items-center gap-2 justify-center w-full"
                >
                  <DownloadIcon className="h-4 w-4" />
                  Télécharger le document
                </Link>
                {text.document.filename && (
                  <p className="text-xs text-pabps-gray-400 text-center truncate">
                    {text.document.filename}
                  </p>
                )}
              </div>
            )}

            <Link
              href="/textes-officiels"
              className="btn-secondary flex items-center gap-2 justify-center w-full"
            >
              ← Retour aux textes officiels
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
