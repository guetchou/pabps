import type { Metadata } from "next";
import { ShieldCheck, Ship, AlertOctagon } from "lucide-react";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getStandardPage("securite-portuaire");
  if (!page) return {
    title: "Sécurité portuaire",
    description: "Code ISPS, sécurité de navigation et gestion des risques sur le réseau portuaire du PABPS.",
  };
  return {
    title: page.title,
    description: page.search_description || page.intro || undefined,
  };
}

export default async function SecuritePortuairePage() {
  const page = await getStandardPage("securite-portuaire");

  return (
    <>
      <PageHeader
        title={page?.title ?? "Sécurité portuaire"}
        subtitle={page?.intro ?? "Sûreté des installations, sécurité de navigation et maîtrise des risques."}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Sécurité portuaire", href: "/securite-portuaire" },
        ]}
      />

      <section className="container-site py-12">
        {page ? (
          <>
            {page.intro && (
              <p className="text-lg text-pabps-gray-700 leading-relaxed mb-10 max-w-3xl">
                {page.intro}
              </p>
            )}
            {page.body && page.body.length > 0 && (
              <StreamFieldRenderer blocks={page.body} />
            )}
          </>
        ) : (
          /* Fallback hardcodé si la page CMS n'existe pas encore */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <article className="card-institutional p-6 border border-pabps-gray-100">
              <div className="w-12 h-12 rounded-xl bg-pabps-blue-50 text-pabps-blue-700 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-pabps-navy-800 mb-2">Code ISPS</h2>
              <p className="text-sm text-pabps-gray-600">
                Mesures de sûreté portuaire, contrôle d&apos;accès et conformité internationale.
              </p>
            </article>

            <article className="card-institutional p-6 border border-pabps-gray-100">
              <div className="w-12 h-12 rounded-xl bg-cyan-50 text-cyan-700 flex items-center justify-center mb-4">
                <Ship className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-pabps-navy-800 mb-2">Navigation</h2>
              <p className="text-sm text-pabps-gray-600">
                Consignes opérationnelles, zones de vigilance et dispositifs d&apos;escorte.
              </p>
            </article>

            <article className="card-institutional p-6 border border-pabps-gray-100">
              <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center mb-4">
                <AlertOctagon className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-pabps-navy-800 mb-2">Risques</h2>
              <p className="text-sm text-pabps-gray-600">
                Prévention des incidents, plans de continuité et coordination d&apos;urgence.
              </p>
            </article>
          </div>
        )}
      </section>
    </>
  );
}
