import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/layout/PageHeader";
import PortCommunitySystemPanel from "@/components/port/PortCommunitySystemPanel";
import EServicesHub from "@/components/port/EServicesHub";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import { getPCSDashboard, getStandardPage } from "@/lib/api";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "E-services portuaires",
  description:
    "E-services portuaires du PABPS: espaces armateur, chargeur, passager, suivi des demandes et Port Community System.",
};

export default async function ServicesEnLignePage() {
  const page = await getStandardPage("services-en-ligne");
  if (!page) notFound();
  let dashboard = null;
  try {
    dashboard = await getPCSDashboard();
  } catch {
    dashboard = null;
  }

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/services-en-ligne" },
        ]}
      />

      <section className="container-site py-12 space-y-10">
        {page.body && page.body.length > 0 && <StreamFieldRenderer blocks={page.body} />}

        <EServicesHub />

        <PortCommunitySystemPanel dashboard={dashboard} />
      </section>
    </>
  );
}
