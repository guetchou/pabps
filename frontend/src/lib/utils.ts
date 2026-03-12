// =============================================================================
// PABPS — Utilitaires communs
// =============================================================================

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, isValid } from "date-fns";
import { fr } from "date-fns/locale";

// ─── Classe CSS merge ─────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ─── Dates ───────────────────────────────────────────────────────────────────

export function formatDate(dateStr: string | null | undefined, fmt = "d MMMM yyyy"): string {
  if (!dateStr) return "";
  try {
    const date = parseISO(dateStr);
    if (!isValid(date)) return dateStr;
    return format(date, fmt, { locale: fr });
  } catch {
    return dateStr;
  }
}

export function formatDateShort(dateStr: string | null | undefined): string {
  return formatDate(dateStr, "dd/MM/yyyy");
}

export function isExpired(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  try {
    return parseISO(dateStr) < new Date();
  } catch {
    return false;
  }
}

// ─── Texte ───────────────────────────────────────────────────────────────────

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + "…";
}

export function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, "").trim();
}

// ─── Fichiers ────────────────────────────────────────────────────────────────

export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toUpperCase() ?? "";
}

export function getDocTypeLabel(docType: string): string {
  const labels: Record<string, string> = {
    pdf: "PDF",
    doc: "Word",
    xls: "Excel",
    ppt: "PowerPoint",
    autre: "Fichier",
  };
  return labels[docType] ?? docType.toUpperCase();
}

export function getDocTypeColor(docType: string): string {
  const colors: Record<string, string> = {
    pdf: "text-red-600 bg-red-50",
    doc: "text-blue-600 bg-blue-50",
    xls: "text-green-600 bg-green-50",
    ppt: "text-orange-600 bg-orange-50",
    autre: "text-gray-600 bg-gray-50",
  };
  return colors[docType] ?? "text-gray-600 bg-gray-50";
}

// ─── Appels d'offres ──────────────────────────────────────────────────────────

export function getTenderStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    ouvert: "Ouvert",
    clos: "Clôturé",
    attribue: "Attribué",
    annule: "Annulé",
  };
  return labels[status] ?? status;
}

export function getTenderStatusStyle(status: string): string {
  const styles: Record<string, string> = {
    ouvert: "text-green-700 bg-green-100 border-green-200",
    clos: "text-gray-600 bg-gray-100 border-gray-200",
    attribue: "text-blue-700 bg-blue-100 border-blue-200",
    annule: "text-red-700 bg-red-100 border-red-200",
  };
  return styles[status] ?? "text-gray-600 bg-gray-100";
}

// ─── Publications ─────────────────────────────────────────────────────────────

export function getPubTypeLabel(pubType: string): string {
  const labels: Record<string, string> = {
    rapport_annuel: "Rapport annuel",
    rapport_activite: "Rapport d'activité",
    etude: "Étude",
    statistiques: "Statistiques",
    bulletin: "Bulletin",
    appel_offre: "Appel d'offres",
    autre: "Publication",
  };
  return labels[pubType] ?? pubType;
}

// ─── Textes officiels ─────────────────────────────────────────────────────────

export function getTextTypeLabel(textType: string): string {
  const labels: Record<string, string> = {
    loi: "Loi",
    decret: "Décret",
    arrete: "Arrêté",
    circulaire: "Circulaire",
    note: "Note de service",
    convention: "Convention",
    autre: "Texte officiel",
  };
  return labels[textType] ?? textType;
}

// ─── SEO ─────────────────────────────────────────────────────────────────────

export function buildPageTitle(pageTitle: string, siteName = "PABPS"): string {
  if (!pageTitle) return siteName;
  return `${pageTitle} — ${siteName}`;
}

export function buildMetaDescription(
  description: string,
  fallback = "Port Autonome de Brazzaville et Ports Secondaires — Portail institutionnel officiel."
): string {
  return description?.trim() || fallback;
}
