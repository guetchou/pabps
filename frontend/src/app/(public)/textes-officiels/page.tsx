import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getIndexPage, getOfficialTexts } from "@/lib/api";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PageHeader from "@/components/layout/PageHeader";
import { formatDateShort, stripHtml } from "@/lib/utils";
import { FileTextIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getIndexPage("textes-officiels");
  if (!page) {
    return {
      title: "Textes officiels",
      description: "Consultez les textes officiels, lois, décrets et arrêtés relatifs au PABPS.",
    };
  }

  return {
    title: page.title,
    description: page.search_description || stripHtml(page.intro) || undefined,
  };
}

interface Props {
  searchParams?: {
    page?: string;
    type?: string;
  };
}

const TEXT_TYPES: Record<string, string> = {
  loi: "Loi",
  decret: "Décret",
  arrete: "Arrêté",
  circulaire: "Circulaire",
  convention: "Convention",
  autre: "Autre",
};

export default async function TextesOfficielsPage({ searchParams }: Props) {
  const currentPage = Number(searchParams?.page ?? "1");
  const activeType = searchParams?.type ?? "";

  const [page, data] = await Promise.all([
    getIndexPage("textes-officiels"),
    getOfficialTexts({
      page: currentPage,
      ...(activeType ? { type: activeType } : {}),
    }),
  ]);
  if (!page) notFound();

  const texts = data?.results ?? [];
  const totalCount = data?.count ?? 0;
  const pageSize = 20;
  const totalPages = Math.ceil(totalCount / pageSize);

  function buildUrl(params: Record<string, string | number>) {
    const sp = new URLSearchParams();
    if (activeType) sp.set("type", activeType);
    Object.entries(params).forEach(([k, v]) => sp.set(k, String(v)));
    return `/textes-officiels?${sp.toString()}`;
  }

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={stripHtml(page.intro) || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/textes-officiels" },
        ]}
      />

      <section className="container-site py-12">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          <span className="text-sm font-medium text-pabps-gray-600 mr-2">
            Filtrer par type :
          </span>
          <Link
            href="/textes-officiels"
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              !activeType
                ? "bg-pabps-navy-700 text-white"
                : "bg-pabps-gray-100 text-pabps-gray-700 hover:bg-pabps-gray-200"
            }`}
          >
            Tous
          </Link>
          {Object.entries(TEXT_TYPES).map(([value, label]) => (
            <Link
              key={value}
              href={`/textes-officiels?type=${value}`}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                activeType === value
                  ? "bg-pabps-navy-700 text-white"
                  : "bg-pabps-gray-100 text-pabps-gray-700 hover:bg-pabps-gray-200"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>

        {/* Results */}
        {texts.length === 0 ? (
          <p className="text-pabps-gray-500 text-center py-16">
            Aucun texte officiel trouvé.
          </p>
        ) : (
          <>
            <p className="text-sm text-pabps-gray-500 mb-4">
              {totalCount} texte{totalCount > 1 ? "s" : ""} trouvé
              {totalCount > 1 ? "s" : ""}
            </p>

            <div className="overflow-x-auto rounded-xl border border-pabps-gray-200 shadow-sm">
              <table className="min-w-full divide-y divide-pabps-gray-200 text-sm">
                <thead className="bg-pabps-navy-50">
                  <tr>
                    <th className="px-5 py-3 text-left font-semibold text-pabps-navy-700 w-1/2">
                      Titre
                    </th>
                    <th className="px-5 py-3 text-left font-semibold text-pabps-navy-700">
                      Type
                    </th>
                    <th className="px-5 py-3 text-left font-semibold text-pabps-navy-700">
                      Référence
                    </th>
                    <th className="px-5 py-3 text-left font-semibold text-pabps-navy-700">
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pabps-gray-100 bg-white">
                  {texts.map((text) => (
                    <tr
                      key={text.slug}
                      className="hover:bg-pabps-blue-50 transition-colors"
                    >
                      <td className="px-5 py-3">
                        <Link
                          href={`/textes-officiels/${text.slug}`}
                          className="flex items-center gap-2 font-medium text-pabps-navy-800 hover:text-pabps-blue-600 hover:underline"
                        >
                          <FileTextIcon className="h-4 w-4 shrink-0 text-pabps-teal-500" />
                          {text.title}
                        </Link>
                      </td>
                      <td className="px-5 py-3 text-pabps-gray-600">
                        {TEXT_TYPES[text.text_type] ?? text.text_type}
                      </td>
                      <td className="px-5 py-3 text-pabps-gray-500 font-mono text-xs">
                        {text.reference_number ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-pabps-gray-500 whitespace-nowrap">
                        {text.publication_date
                          ? formatDateShort(text.publication_date)
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-4 mt-8">
                {currentPage > 1 ? (
                  <Link
                    href={buildUrl({ page: currentPage - 1 })}
                    className="btn-secondary flex items-center gap-1"
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                    Précédent
                  </Link>
                ) : (
                  <span className="btn-secondary opacity-40 cursor-not-allowed flex items-center gap-1">
                    <ChevronLeftIcon className="h-4 w-4" />
                    Précédent
                  </span>
                )}

                <span className="text-sm text-pabps-gray-600">
                  Page {currentPage} sur {totalPages}
                </span>

                {currentPage < totalPages ? (
                  <Link
                    href={buildUrl({ page: currentPage + 1 })}
                    className="btn-secondary flex items-center gap-1"
                  >
                    Suivant
                    <ChevronRightIcon className="h-4 w-4" />
                  </Link>
                ) : (
                  <span className="btn-secondary opacity-40 cursor-not-allowed flex items-center gap-1">
                    Suivant
                    <ChevronRightIcon className="h-4 w-4" />
                  </span>
                )}
              </div>
            )}
          </>
        )}

        {page.body && page.body.length > 0 && (
          <div className="mt-12">
            <StreamFieldRenderer blocks={page.body} />
          </div>
        )}
      </section>
    </>
  );
}
