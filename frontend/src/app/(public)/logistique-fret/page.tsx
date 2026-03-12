import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Logistique & Fret",
  description:
    "Infrastructures, services marchandise, corridor multimodal, tarification et procédures du PABPS.",
};

export default async function LogistiqueFretPage() {
  const page = await getStandardPage("logistique-fret");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/logistique-fret" },
        ]}
      />

      <section className="container-site py-12">
        {page.body && page.body.length > 0 && <StreamFieldRenderer blocks={page.body} />}
      </section>
    </>
  );
}
