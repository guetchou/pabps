import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

interface Props {
  params: { slug: string };
}

const FALLBACK_PAGES: Record<string, { title: string; intro: string }> = {
  "transition-energetique": {
    title: "Transition Énergétique",
    intro:
      "<p>Le PABPS accélère l'électrification des quais, la modernisation des équipements et l'intégration progressive d'énergies propres pour réduire l'intensité carbone des opérations portuaires.</p>",
  },
  "protection-fleuve": {
    title: "Protection du Fleuve",
    intro:
      "<p>Le PABPS déploie une gestion renforcée des déchets portuaires et des hydrocarbures, avec des protocoles de prévention et d'intervention pour préserver durablement les eaux du fleuve Congo.</p>",
  },
  "rapport-rse": {
    title: "Rapport RSE",
    intro:
      "<p>La stratégie RSE du PABPS structure la transparence environnementale, sociale et économique à travers des indicateurs mesurables, des audits et des engagements publics de performance durable.</p>",
  },
};

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getStandardPage(params.slug);
  const fallback = FALLBACK_PAGES[params.slug];
  return {
    title: page?.title || fallback?.title || "Engagement Durable",
    description:
      page?.search_description ||
      (fallback ? `Vision Port Vert — ${fallback.title}` : "Engagement durable du PABPS"),
  };
}

export default async function EngagementSubPage({ params }: Props) {
  const page = await getStandardPage(params.slug);
  const fallback = FALLBACK_PAGES[params.slug];

  if (!page && !fallback) {
    notFound();
  }

  const title = page?.title || fallback!.title;
  const intro = page?.intro || fallback!.intro;
  const body = page?.body || [];

  return (
    <>
      <PageHeader
        title={title}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Engagement Durable", href: "/engagement-durable" },
          { label: title, href: `/engagement-durable/${params.slug}` },
        ]}
      />

      <section className="container-site py-12 space-y-8">
        <div
          className="prose-institutional text-lg text-pabps-gray-700 max-w-none"
          dangerouslySetInnerHTML={{ __html: intro }}
        />

        {body.length > 0 && <StreamFieldRenderer blocks={body} />}
      </section>
    </>
  );
}
