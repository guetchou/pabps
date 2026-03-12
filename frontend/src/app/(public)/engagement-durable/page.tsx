import type { Metadata } from "next";
import Image from "next/image";
import { getHomePage, getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

const FALLBACK_INTRO =
  "<p>Le PABPS engage une transformation durable de ses infrastructures et de ses pratiques afin de conjuguer performance logistique et préservation du Bassin du Congo.</p>";

export const revalidate = 300;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("engagement-durable");
  return {
    title: page?.title || "Vision 2030 : Port Vert",
    description:
      page?.search_description ||
      "Engagement Durable du PABPS : transition énergétique, protection du fleuve et gouvernance RSE.",
  };
}

export default async function EngagementDurablePage() {
  const [page, home] = await Promise.all([
    getStandardPage("engagement-durable"),
    getHomePage(),
  ]);

  const title = page?.title || "Vision 2030 : Port Vert";
  const intro = page?.intro || home?.impact_text || FALLBACK_INTRO;
  const body = page?.body || [];
  const manifestoTitle = home?.manifesto_title || "Manifeste : Pour un Horizon Fluvial Durable";
  const manifestoBody = home?.manifesto_body || "";
  const manifestoImage = home?.manifesto_image;

  return (
    <>
      <PageHeader
        title={title}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Engagement Durable", href: "/engagement-durable" },
        ]}
      />

      <section className="container-site py-12 space-y-10">
        <div
          className="prose-institutional text-lg text-pabps-gray-700 max-w-none border-l-4 border-emerald-500 pl-5"
          dangerouslySetInnerHTML={{ __html: intro }}
        />

        {body.length > 0 && <StreamFieldRenderer blocks={body} />}

        {manifestoBody && (
          <div className="rounded-2xl overflow-hidden bg-pabps-navy-950 border border-pabps-navy-800">
            <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="relative min-h-[280px]">
                <Image
                  src={manifestoImage?.desktop || manifestoImage?.large || manifestoImage?.url || "/images/hero-banner.png"}
                  alt="Vision Port Vert du PABPS"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-pabps-navy-950/70 via-transparent to-transparent" />
              </div>
              <div className="p-7 md:p-10">
                <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-4">
                  {manifestoTitle}
                </h2>
                <div
                  className="prose prose-sm sm:prose-base max-w-none prose-invert prose-strong:text-emerald-300 text-pabps-gray-100"
                  dangerouslySetInnerHTML={{ __html: manifestoBody }}
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
