// =============================================================================
// PABPS — Espace Investisseurs
// Regroupe projets, opportunités et documents financiers téléchargeables
// =============================================================================

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getDocuments, getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import DocumentCard from "@/components/documents/DocumentCard";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Espace Investisseurs",
  description:
    "Accédez aux rapports financiers, études de marché et documents de référence pour vos projets d'investissement au PABPS.",
};

export default async function EspaceInvestisseursPage() {
  const page = await getStandardPage("espace-investisseurs");
  if (!page) notFound();
  const docsRes = await getDocuments({ category: "investisseurs", page_size: 8 } as Parameters<typeof getDocuments>[0]).catch(() => null);
  const docs = docsRes?.results ?? [];

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/espace-investisseurs" },
        ]}
      />

      <section className="container-site py-12 space-y-14">
        {page.body && page.body.length > 0 && <StreamFieldRenderer blocks={page.body} />}

        {/* ── Documents investisseurs ── */}
        {docs.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-extrabold text-pabps-navy-800">
                Documents de référence
              </h2>
              <Link href="/documents?category=investisseurs" className="text-sm font-semibold text-pabps-blue-600 hover:underline">
                Tous les documents →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {docs.map((doc) => (
                <DocumentCard key={doc.id} document={doc} layout="grid" />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}
