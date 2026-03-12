import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getHomePage, getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Investir au PABPS",
  description:
    "Opportunités, projets structurants et partenariats pour développer l'écosystème logistique fluvial du PABPS.",
};

const STATUS_LABELS: Record<string, string> = {
  en_cours: "En cours",
  planifie: "Planifié",
  livre: "Livré",
};

export default async function InvestirPabpsPage() {
  const page = await getStandardPage("investir-pabps");
  if (!page) notFound();
  const home = await getHomePage();
  const projects =
    home?.projects
      ?.filter((block) => block.type === "project")
      .map((block) => block.value)
      .slice(0, 6) ?? [];

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/investir-pabps" },
        ]}
      />

      <section className="container-site py-12 space-y-10">
        {page.body && page.body.length > 0 && <StreamFieldRenderer blocks={page.body} />}

        <div className="rounded-2xl border border-cyan-100 bg-cyan-50/40 p-6 md:p-8">
          <h2 className="text-2xl font-extrabold text-pabps-navy-800 mb-2">
            Projets structurants
          </h2>
          {projects.length === 0 ? (
            <p className="text-sm text-pabps-gray-600">
              Renseigne les projets dans la HomePage CMS pour alimenter cette
              section automatiquement.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {projects.map((project) => (
                <article
                  key={project.title}
                  className="rounded-xl border border-cyan-100 bg-white p-4"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h3 className="font-bold text-pabps-navy-800">{project.title}</h3>
                    <span className="text-xs font-semibold uppercase tracking-wide text-cyan-800 bg-cyan-100 px-2 py-1 rounded-full">
                      {STATUS_LABELS[project.status] || project.status}
                    </span>
                  </div>
                  <p className="text-sm text-pabps-gray-600">{project.summary}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
