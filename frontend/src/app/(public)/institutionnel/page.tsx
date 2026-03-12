import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Institutionnel",
  description:
    "Direction, organisation, cadre juridique et réseau des ports du PABPS.",
};

export default async function InstitutionnelPage() {
  const page = await getStandardPage("institutionnel");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/institutionnel" },
        ]}
      />

      <section className="container-site py-12">
        {page.body && page.body.length > 0 && <StreamFieldRenderer blocks={page.body} />}
      </section>
    </>
  );
}
