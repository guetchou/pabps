import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PageHeader from "@/components/layout/PageHeader";
import { getStandardPage } from "@/lib/api";
import { stripHtml } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("formalites-embarquement");
  return {
    title: page?.title ?? "Formalites d'embarquement",
    description:
      page?.search_description ||
      stripHtml(page?.intro ?? "") ||
      "Documents requis, controles, delais d'arrivee au terminal et consignes d'embarquement du PABPS.",
  };
}

export default async function FormalitesEmbarquementPage() {
  const page = await getStandardPage("formalites-embarquement");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Voyageurs", href: "/voyageurs" },
          { label: page.title, href: "/voyageurs/formalites-embarquement" },
        ]}
      />

      <section className="bg-white">
        <div className="container-site py-10 md:py-12">
          {page.body && page.body.length > 0 && (
            <div className="space-y-8">
              <StreamFieldRenderer blocks={page.body} />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
