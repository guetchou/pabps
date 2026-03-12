import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  description:
    "Politique de confidentialité et de protection des données personnelles du portail PABPS.",
};

export default async function PolitiqueConfidentialitePage() {
  const page = await getStandardPage("politique-confidentialite");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          {
            label: page.title,
            href: "/politique-confidentialite",
          },
        ]}
      />

      <section className="container-site py-12 max-w-3xl">
        {page.body && page.body.length > 0 && <StreamFieldRenderer blocks={page.body} />}
      </section>
    </>
  );
}
