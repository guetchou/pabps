import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Radar,
  TrendingUp,
  Smartphone,
  Lock,
} from "lucide-react";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Transformation digitale",
  description:
    "Le Smart Port fluvial du PABPS : dématérialisation, traçabilité temps réel et gestion prédictive des opérations portuaires.",
};

const FALLBACK_INTRO =
  "<p>La digitalisation du PABPS transforme l'exploitation portuaire en système d'information intégré, avec une approche interopérable entre le port, la douane et le CFCO.</p>";

const PILLARS = [
  {
    id: "dematerialisation",
    title: "Dématérialisation (Zéro Papier)",
    text: "Guichet Unique Fluvial pour les formalités administratives, manifestes et demandes d'accostage.",
    benefit:
      "Réduction des délais de traitement et baisse de l'empreinte carbone opérationnelle.",
    icon: <FileText className="w-6 h-6" />,
  },
  {
    id: "tracking",
    title: "Tracking et Traçabilité",
    text: "Suivi en temps réel des cargaisons entre Brazzaville, Ouesso et Impfondo.",
    benefit:
      "Sécurité logistique renforcée et transparence totale pour les opérateurs.",
    icon: <Radar className="w-6 h-6" />,
  },
  {
    id: "predictif",
    title: "Gestion Prédictive",
    text: "Utilisation des données hydrologiques et d'exploitation pour anticiper curage et niveaux d'eau.",
    benefit:
      "Optimisation des coûts de maintenance et meilleure planification des opérations.",
    icon: <TrendingUp className="w-6 h-6" />,
  },
];

export default async function TransformationDigitalePage() {
  const page = await getStandardPage("transformation-digitale");
  const intro = page?.intro || FALLBACK_INTRO;
  const body = page?.body || [];

  return (
    <>
      <PageHeader
        title={page?.title || "Smart Port Fluvial"}
        subtitle="La transformation digitale au service de la célérité opérationnelle."
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Transformation digitale", href: "/transformation-digitale" },
        ]}
      />

      <section className="container-site py-12 space-y-10">
        <div
          className="prose-institutional text-lg text-pabps-gray-700 max-w-none border-l-4 border-cyan-500 pl-5"
          dangerouslySetInnerHTML={{ __html: intro }}
        />

        <div className="rounded-2xl bg-gradient-to-r from-cyan-600 to-blue-700 text-white p-6 md:p-8">
          <p className="text-lg md:text-xl leading-relaxed font-medium">
            « En connectant nos ports par le numérique, nous abolissons les
            distances entre Brazzaville et l&apos;hinterland. Le PABPS devient une
            plateforme intelligente où chaque donnée optimise un flux. »
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {PILLARS.map((pillar) => (
            <article
              key={pillar.id}
              className="card-institutional p-6 border border-cyan-100 hover:border-cyan-300"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center mb-4">
                {pillar.icon}
              </div>
              <h2 className="text-lg font-bold text-pabps-navy-800 mb-2">
                {pillar.title}
              </h2>
              <p className="text-sm text-pabps-gray-600 leading-relaxed mb-3">
                {pillar.text}
              </p>
              <p className="text-sm font-medium text-cyan-800">{pillar.benefit}</p>
            </article>
          ))}
        </div>

        <div className="card-institutional p-6 md:p-8 border border-blue-100 bg-blue-50/40">
          <h2 className="text-2xl font-bold text-pabps-navy-800 mb-6">
            Infographie de flux numérique
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="rounded-xl bg-white p-4 border border-blue-100">
              <Smartphone className="w-6 h-6 text-blue-700 mb-2" />
              <h3 className="font-semibold text-pabps-navy-800">Déclaration mobile</h3>
              <p className="text-sm text-pabps-gray-600">Soumission depuis smartphone.</p>
            </div>
            <div className="rounded-xl bg-white p-4 border border-blue-100">
              <FileText className="w-6 h-6 text-cyan-700 mb-2" />
              <h3 className="font-semibold text-pabps-navy-800">Guichet unique</h3>
              <p className="text-sm text-pabps-gray-600">Validation numérique des formalités.</p>
            </div>
            <div className="rounded-xl bg-white p-4 border border-blue-100">
              <Radar className="w-6 h-6 text-sky-700 mb-2" />
              <h3 className="font-semibold text-pabps-navy-800">Tracking temps réel</h3>
              <p className="text-sm text-pabps-gray-600">Position continue de la cargaison.</p>
            </div>
            <div className="rounded-xl bg-white p-4 border border-blue-100">
              <Lock className="w-6 h-6 text-blue-900 mb-2" />
              <h3 className="font-semibold text-pabps-navy-800">Livraison sécurisée</h3>
              <p className="text-sm text-pabps-gray-600">Sortie optimisée au port de destination.</p>
            </div>
          </div>
        </div>

        {body.length > 0 && <StreamFieldRenderer blocks={body} />}

        <div className="rounded-2xl bg-pabps-navy-900 text-white p-6 md:p-8 border border-pabps-navy-700">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3">
            Votre Port à portée de clic
          </h2>
          <p className="text-pabps-gray-200 mb-6 max-w-2xl">
            Accédez à notre écosystème numérique pour piloter vos opérations
            fluviales en temps réel.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/portail-pro" className="btn-gold">
              Accès Portail Pro
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/contact" className="btn-secondary border-white text-white hover:bg-white hover:text-pabps-navy">
              Assistance de connexion
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
