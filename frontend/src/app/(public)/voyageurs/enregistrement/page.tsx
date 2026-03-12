import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PageHeader from "@/components/layout/PageHeader";
import { getStandardPage } from "@/lib/api";
import { stripHtml } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("enregistrement");
  return {
    title: page?.title ?? "Enregistrement",
    description:
      page?.search_description ||
      stripHtml(page?.intro ?? "") ||
      "Etapes d'enregistrement, verification documentaire et acces a l'embarquement pour les passagers du PABPS.",
  };
}

export default async function EnregistrementPage() {
  const page = await getStandardPage("enregistrement");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Voyageurs", href: "/voyageurs" },
          { label: page.title, href: "/voyageurs/enregistrement" },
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
