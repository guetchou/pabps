import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Mentions légales",
  description:
    "Mentions légales du portail institutionnel du Port Autonome de Brazzaville et Ports Secondaires (PABPS).",
};

export default async function MentionsLegalesPage() {
  const page = await getStandardPage("mentions-legales");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/mentions-legales" },
        ]}
      />

      <section className="container-site py-12 max-w-3xl">
        {page.body && page.body.length > 0 && <StreamFieldRenderer blocks={page.body} />}
      </section>
    </>
  );
}
