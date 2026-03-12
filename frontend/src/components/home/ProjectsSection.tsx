// =============================================================================
// PABPS — Section Projets structurants
// =============================================================================

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Anchor,
  Construction,
  Radar,
  CalendarClock,
  Leaf,
} from "lucide-react";
import type { HomeProjectBlock } from "@/types";

type ProjectItem = HomeProjectBlock["value"];

const STATUS_STYLES: Record<ProjectItem["status"], string> = {
  en_cours: "bg-amber-50 text-amber-700 border-amber-200",
  planifie: "bg-blue-50 text-blue-700 border-blue-200",
  livre: "bg-green-50 text-green-700 border-green-200",
};

const STATUS_LABELS: Record<ProjectItem["status"], string> = {
  en_cours: "En cours",
  planifie: "Planifié",
  livre: "Livré",
};

const PROJECT_ICONS = [
  <Construction key="construction" className="w-5 h-5" />,
  <Radar key="radar" className="w-5 h-5" />,
  <Anchor key="anchor" className="w-5 h-5" />,
];

interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export default function ProjectsSection({ projects }: ProjectsSectionProps) {
  if (!projects || projects.length === 0) return null;

  return (
    <section className="section-py bg-gradient-section" aria-labelledby="projects-title">
      <div className="container-site">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 bg-white text-pabps-navy text-xs font-semibold uppercase tracking-widest px-3 py-1.5 rounded-full border border-pabps-gray-200 mb-4">
              Les projets
            </div>
            <h2 id="projects-title" className="text-3xl sm:text-4xl font-extrabold text-pabps-navy-800">
              Projets structurants
            </h2>
            <p className="text-pabps-gray-500 mt-2 max-w-2xl">
              Initiatives prioritaires pour renforcer la performance portuaire et la
              connectivité fluviale nationale.
            </p>
          </div>
          <Link
            href="/publications"
            className="inline-flex items-center gap-2 text-pabps-blue-700 font-semibold text-sm hover:text-pabps-navy transition-colors"
          >
            En savoir plus
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.slice(0, 6).map((project, index) => (
            <Link
              key={project.title}
              href={project.url || "/publications"}
              className="group card-institutional p-6 border border-pabps-gray-100 hover:border-pabps-blue-200 relative"
            >
              <div className="relative h-36 rounded-xl overflow-hidden mb-4 border border-pabps-gray-100 bg-gradient-to-br from-pabps-navy-900 to-pabps-blue-700">
                {project.image?.card || project.image?.thumbnail || project.image?.url ? (
                  <Image
                    src={project.image.card || project.image.thumbnail || project.image.url || "/images/hero-banner.png"}
                    alt={project.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-white/90">
                    {PROJECT_ICONS[index % PROJECT_ICONS.length]}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-pabps-navy-950/70 to-transparent" />
                {project.eco_note && (
                  <div className="absolute left-3 bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <div className="inline-flex items-start gap-1.5 text-[11px] leading-tight text-emerald-50 bg-emerald-700/90 border border-emerald-300/30 rounded-lg px-2.5 py-1.5">
                      <Leaf className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                      {project.eco_note}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-pabps-blue-50 text-pabps-blue-700 flex items-center justify-center">
                  {PROJECT_ICONS[index % PROJECT_ICONS.length]}
                </div>
                <span
                  className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${STATUS_STYLES[project.status]}`}
                >
                  {STATUS_LABELS[project.status]}
                </span>
              </div>

              <h3 className="text-lg font-bold text-pabps-navy-800 group-hover:text-pabps-blue-700 transition-colors mb-2">
                {project.title}
              </h3>

              <p className="text-sm text-pabps-gray-600 leading-relaxed mb-4">
                {project.summary}
              </p>

              {project.timeline && (
                <div className="flex items-center gap-2 text-sm text-pabps-gray-500">
                  <CalendarClock className="w-4 h-4" />
                  {project.timeline}
                </div>
              )}

              {project.eco_note && (
                <p className="text-xs text-emerald-700 mt-3 font-medium">
                  Impact environnemental : {project.eco_note}
                </p>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
