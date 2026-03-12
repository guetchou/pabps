import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, GraduationCap, Users } from "lucide-react";
import PageHeader from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Carrières",
  description:
    "Recrutement et stages au PABPS: offres d'emploi, immersion professionnelle et parcours métiers portuaires.",
};

const CAREER_PILLARS = [
  {
    title: "Offres d'emploi",
    description:
      "Postes ouverts pour renforcer les opérations portuaires, techniques et administratives du PABPS.",
    icon: <Briefcase className="w-6 h-6" />,
  },
  {
    title: "Stages",
    description:
      "Programmes d'immersion pour étudiants et jeunes diplômés dans les métiers du transport fluvial.",
    icon: <GraduationCap className="w-6 h-6" />,
  },
  {
    title: "Métiers du port",
    description:
      "Découverte des filières: exploitation, sécurité, maintenance, data portuaire et services aux usagers.",
    icon: <Users className="w-6 h-6" />,
  },
];

export default function CarrieresPage() {
  return (
    <>
      <PageHeader
        title="Carrières - Recrutement & Stages"
        subtitle="Nous rejoindre au PABPS: opportunités d'emploi, stages et parcours métiers au service de la performance fluviale."
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Carrières", href: "/carrieres" },
        ]}
      />

      <section className="container-site py-12 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CAREER_PILLARS.map((pillar) => (
            <article key={pillar.title} className="card-institutional p-6 border border-pabps-gray-100">
              <div className="w-12 h-12 rounded-xl bg-pabps-blue-50 text-pabps-blue-700 flex items-center justify-center mb-4">
                {pillar.icon}
              </div>
              <h2 className="text-lg font-bold text-pabps-navy-800 mb-2">
                {pillar.title}
              </h2>
              <p className="text-sm text-pabps-gray-600">{pillar.description}</p>
            </article>
          ))}
        </div>

        <div
          id="recrutement-stages"
          className="rounded-2xl border border-pabps-gray-200 bg-pabps-gray-50 p-6 md:p-8 scroll-mt-28"
        >
          <h2 className="text-2xl font-extrabold text-pabps-navy-800 mb-2">
            Recrutement et stages
          </h2>
          <p className="text-sm text-pabps-gray-700 mb-5 max-w-3xl">
            Consultez les postes ouverts, les campagnes de stages et les profils
            recherchés. Les opportunités RH sont publiées dans les actualités et
            peuvent être déposées en ligne.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/actualites" className="btn-secondary">
              Voir les offres en cours
            </Link>
            <Link href="/contact" className="btn-primary">
              Déposer une candidature
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div
          id="nous-rejoindre"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 md:p-8 scroll-mt-28"
        >
          <h2 className="text-2xl font-extrabold text-pabps-navy-800 mb-2">
            Nous rejoindre
          </h2>
          <p className="text-sm text-pabps-gray-700 mb-5 max-w-3xl">
            Vous souhaitez contribuer au Port Vert, au Smart Port fluvial et à
            l'intégration logistique régionale ? Soumettez votre candidature pour
            rejoindre les équipes techniques, opérationnelles ou support du PABPS.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn-primary">
              Nous rejoindre
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/le-pabps" className="btn-secondary">
              Découvrir l'institution
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
