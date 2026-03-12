import type { Metadata } from "next";
import Link from "next/link";
import {
  FileText,
  Radar,
  Lock,
  Waves,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { getStandardPage } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Portail Pro",
  description:
    "Votre Port à portée de clic: guichet unique électronique, tracking des cargaisons, paiements sécurisés et observatoire du fleuve.",
};

const FALLBACK_INTRO =
  "<p>Accédez à notre écosystème numérique pour piloter vos opérations en temps réel.</p>";

const SERVICES = [
  {
    id: "gue",
    title: "Guichet Unique Électronique (GUE)",
    text: "Soumettez vos manifestes, demandes d'accostage et déclarations de marchandises directement en ligne.",
    benefit: "Réduction du temps de traitement de 40%.",
    status: "Disponible 24h/24 et 7j/7",
    icon: <FileText className="w-6 h-6" />,
  },
  {
    id: "track-trace",
    title: "Suivi de Cargaison (Track & Trace)",
    text: "Suivez vos marchandises de Brazzaville à Ouesso avec des mises à jour en temps réel.",
    benefit: "Transparence totale et sécurité renforcée des actifs.",
    status: "Monitoring en continu",
    icon: <Radar className="w-6 h-6" />,
  },
  {
    id: "paiement-securise",
    title: "Facturation et Paiement Sécurisé",
    text: "Consultez vos factures, téléchargez vos reçus et payez via virement ou Mobile Money.",
    benefit: "Traçabilité financière et fluidité des sorties de marchandises.",
    status: "Canaux partenaires certifiés",
    icon: <Lock className="w-6 h-6" />,
  },
  {
    id: "observatoire-fleuve",
    title: "Observatoire du Fleuve (Niveau & Navigation)",
    text: "Consultez les bulletins hydrologiques et alertes de navigabilité pour ajuster vos plans de chargement.",
    benefit: "Anticipation des risques et optimisation de la charge utile.",
    status: "Données mises à jour en continu",
    icon: <Waves className="w-6 h-6" />,
  },
];

export default async function PortailProPage() {
  const page = await getStandardPage("portail-pro");
  const intro = page?.intro || FALLBACK_INTRO;
  const body = page?.body || [];

  return (
    <>
      <PageHeader
        title={page?.title || "Votre Port à portée de clic"}
        subtitle="Accédez à notre écosystème numérique pour piloter vos opérations en temps réel."
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Portail Pro", href: "/portail-pro" },
        ]}
      />

      <section className="container-site py-12 space-y-10">
        <div
          className="prose-institutional text-lg text-pabps-gray-700 max-w-none"
          dangerouslySetInnerHTML={{ __html: intro }}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {SERVICES.map((service) => (
            <article
              key={service.id}
              id={service.id}
              className="card-institutional p-6 border border-cyan-100 hover:border-cyan-300 scroll-mt-24"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center">
                  {service.icon}
                </div>
                <span className="text-xs font-semibold uppercase tracking-wide text-cyan-800 bg-cyan-100 border border-cyan-200 rounded-full px-3 py-1">
                  {service.status}
                </span>
              </div>
              <h2 className="text-xl font-bold text-pabps-navy-800 mb-2">
                {service.title}
              </h2>
              <p className="text-sm text-pabps-gray-600 leading-relaxed mb-3">
                {service.text}
              </p>
              <p className="text-sm font-medium text-cyan-800">
                Avantage: {service.benefit}
              </p>
            </article>
          ))}
        </div>

        {body.length > 0 && <StreamFieldRenderer blocks={body} />}

        <div className="rounded-2xl bg-pabps-navy-900 text-white p-6 md:p-8 border border-pabps-navy-700">
          <p className="text-sm uppercase tracking-wider text-cyan-300 font-semibold mb-2">
            Espace Client
          </p>
          <h2 className="text-2xl md:text-3xl font-extrabold mb-2 text-white">
            Déjà partenaire ? Connectez-vous à votre Espace Client
          </h2>
          <p className="text-pabps-gray-200 mb-6 max-w-2xl">
            Vos accès sont délivrés et administrés par le PABPS pour garantir
            une connexion sécurisée aux services métiers.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/connexion" className="btn-gold">
              Connexion Sécurisée
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="https://wa.me/242066650000?text=Bonjour%20PABPS%2C%20j%27ai%20besoin%20d%27aide%20pour%20le%20Portail%20Pro."
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary border-white text-white hover:bg-white hover:text-pabps-navy"
            >
              <MessageCircle className="w-4 h-4" />
              Support WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
