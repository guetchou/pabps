// =============================================================================
// PABPS — Page d'accueil institutionnelle
// =============================================================================

import type { Metadata } from "next";
import { getHomePage, getHydrologyVigilance, getNews, getPartners, getServices, getSiteConfig } from "@/lib/api";
import HeroSection from "@/components/home/HeroSection";
import NewsHighlights from "@/components/home/NewsHighlights";
import ServicesSection from "@/components/home/ServicesSection";
import ProjectsSection from "@/components/home/ProjectsSection";
import GreenImpactSection from "@/components/home/GreenImpactSection";
import SmartPortSection from "@/components/home/SmartPortSection";
import HomeQuickAccessSection from "@/components/home/HomeQuickAccessSection";
import HomePillarsSection from "@/components/home/HomePillarsSection";
import IntroSection from "@/components/home/IntroSection";
import KeyFiguresSection from "@/components/home/KeyFiguresSection";
import SocialSection from "@/components/home/SocialSection";
import PartnersSection from "@/components/home/PartnersSection";
import type { NewsListItem, ServicePage } from "@/types";

export const metadata: Metadata = {
  title: "Accueil",
  description:
    "Portail officiel du Port Autonome de Brazzaville et Ports Secondaires. Découvrez nos missions, services, actualités et publications institutionnelles.",
};

// Revalidation toutes les 5 minutes
export const revalidate = 300;

export default async function HomePage() {
  // Chargement parallèle des données
  const [homeData, newsData, servicesData, hydrologyData, configData, partnersData] = await Promise.allSettled([
    getHomePage(),
    getNews({ limit: 3 }),
    getServices(),
    getHydrologyVigilance(),
    getSiteConfig(),
    getPartners(),
  ]);

  const home = homeData.status === "fulfilled" ? homeData.value : null;
  const news = newsData.status === "fulfilled"
    ? (Array.isArray(newsData.value) ? newsData.value : newsData.value.results)
    : [];
  const services = servicesData.status === "fulfilled" ? servicesData.value : [];
  const hydrology = hydrologyData.status === "fulfilled" ? hydrologyData.value : null;
  const siteConfig = configData.status === "fulfilled" ? configData.value : null;
  const partners = partnersData.status === "fulfilled" ? partnersData.value : [];

  return (
    <>
      {/* Bannière principale */}
      {home && (
        <HeroSection
          data={{
            hero_title: home.hero_title,
            hero_subtitle: home.hero_subtitle,
            hero_image: home.hero_image,
            hero_cta_primary_text: home.hero_cta_primary_text,
            hero_cta_primary_url: home.hero_cta_primary_url,
            hero_cta_secondary_text: home.hero_cta_secondary_text,
            hero_cta_secondary_url: home.hero_cta_secondary_url,
            key_figures: home.key_figures,
          }}
        />
      )}

      <HomeQuickAccessSection vigilance={hydrology} />

      {/* Introduction institutionnelle */}
      {home?.intro_text && (
        <IntroSection
          title={home.intro_title}
          text={home.intro_text}
        />
      )}

      <HomePillarsSection />

      {/* Le PABPS en Chiffres */}
      <KeyFiguresSection
        cmsFigures={
          home?.key_figures
            ?.filter((b) => b.type === "figure")
            .map((b) => b.value)
        }
      />

      {/* Prestations */}
      <ServicesSection services={services as ServicePage[]} />

      {/* Smart Port fluvial */}
      <SmartPortSection />

      {/* Impact durable */}
      <GreenImpactSection
        data={
          home
            ? {
                impact_title: home.impact_title,
                impact_text: home.impact_text,
                impact_cta_text: home.impact_cta_text,
                impact_cta_url: home.impact_cta_url,
                manifesto_title: home.manifesto_title,
                manifesto_body: home.manifesto_body,
                manifesto_image: home.manifesto_image,
              }
            : null
        }
      />

      {/* Les projets */}
      <ProjectsSection
        projects={
          home?.projects
            ?.filter((b) => b.type === "project")
            .map((b) => b.value) ?? []
        }
      />

      {/* Actualités récentes */}
      <NewsHighlights news={news as NewsListItem[]} />

      {/* Partenaires */}
      <PartnersSection partners={partners} />

      {/* Réseaux sociaux */}
      <SocialSection config={siteConfig} />

      {/* Appels d'offres en cours */}
      <TendersTeaser />
    </>
  );
}

// Widget Appels d'offres — chargement séparé pour la fraîcheur des données
import { getTenders } from "@/lib/api";
import Link from "next/link";
import { ArrowRight, Clock, FileText } from "lucide-react";
import { formatDate, getTenderStatusStyle, getTenderStatusLabel } from "@/lib/utils";

async function TendersTeaser() {
  let tenders = null;
  try {
    const res = await getTenders({ status: "ouvert" });
    tenders = res.results.slice(0, 3);
  } catch {
    return null;
  }

  if (!tenders || tenders.length === 0) return null;

  return (
    <section className="section-py bg-pabps-navy" aria-labelledby="tenders-section-title">
      <div className="container-site">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="w-12 h-1 bg-pabps-gold rounded-full mb-4" />
            <h2 id="tenders-section-title" className="text-3xl font-bold text-white">
              Appels d&apos;offres ouverts
            </h2>
            <p className="text-pabps-gray-400 mt-2">
              Opportunités de marchés en cours du PABPS
            </p>
          </div>
          <Link
            href="/appels-offres"
            className="inline-flex items-center gap-2 text-pabps-gold font-semibold text-sm hover:text-pabps-gold-500 transition-colors flex-shrink-0"
          >
            Voir tous les appels
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="space-y-4">
          {tenders.map((tender) => (
            <Link
              key={tender.id}
              href={`/appels-offres/${tender.slug}`}
              className="block bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl p-5 transition-all duration-200 group"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <FileText className="w-4 h-4 text-pabps-gold flex-shrink-0" />
                    <span className="text-xs font-mono text-pabps-gray-400">{tender.reference}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${getTenderStatusStyle(tender.status)}`}>
                      {getTenderStatusLabel(tender.status)}
                    </span>
                  </div>
                  <h3 className="font-semibold text-white group-hover:text-pabps-gold transition-colors line-clamp-1">
                    {tender.title}
                  </h3>
                  <p className="text-sm text-pabps-gray-400 mt-1 line-clamp-1">{tender.intro_excerpt}</p>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-pabps-gray-400 flex-shrink-0">
                  <Clock className="w-3.5 h-3.5 text-pabps-gold" />
                  <span>Date limite : <strong className="text-white">{formatDate(tender.deadline)}</strong></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
