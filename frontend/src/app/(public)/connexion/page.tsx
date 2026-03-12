import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import PortalLoginForm from "@/components/port/PortalLoginForm";

export const metadata: Metadata = {
  title: "Connexion Portail Pro",
  description:
    "Accès sécurisé aux espaces métiers PABPS: Armateur, Chargeur et Passager.",
};

export default async function ConnexionPage() {
  const page = await getStandardPage("connexion");
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/connexion" },
        ]}
      />

      <section className="container-site py-12 space-y-8">
        {page.body && page.body.length > 0 && <StreamFieldRenderer blocks={page.body} />}
        <PortalLoginForm />
      </section>
    </>
  );
}
