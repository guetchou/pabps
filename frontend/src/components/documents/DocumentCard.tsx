"use client";

// =============================================================================
// PABPS — Carte document téléchargeable
// =============================================================================

import {
  FileText,
  FileSpreadsheet,
  Presentation,
  File,
  Download,
  Calendar,
  Building2,
} from "lucide-react";
import { formatDateShort, getDocTypeLabel, getDocTypeColor, cn } from "@/lib/utils";
import type { LibraryDocument } from "@/types";

// Icônes par type de fichier
function DocTypeIcon({ docType, className }: { docType: string; className?: string }) {
  const cls = cn("flex-shrink-0", className);
  switch (docType) {
    case "pdf": return <FileText className={cls} />;
    case "xls": return <FileSpreadsheet className={cls} />;
    case "ppt": return <Presentation className={cls} />;
    default: return <File className={cls} />;
  }
}

interface DocumentCardProps {
  document: LibraryDocument;
  onDownload?: (doc: LibraryDocument) => void;
  layout?: "grid" | "list";
}

export default function DocumentCard({
  document,
  onDownload,
  layout = "grid",
}: DocumentCardProps) {
  const handleDownload = async () => {
    if (onDownload) {
      onDownload(document);
    } else if (document.file_url) {
      window.open(document.file_url, "_blank", "noopener,noreferrer");
    }
  };

  if (layout === "list") {
    return (
      <div className="card-institutional p-4 flex items-center gap-4 group">
        {/* Icône type */}
        <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0", getDocTypeColor(document.doc_type))}>
          <DocTypeIcon docType={document.doc_type} className="w-5 h-5" />
        </div>

        {/* Infos */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-pabps-navy-800 text-sm leading-snug mb-0.5 truncate">
            {document.title}
          </h3>
          <div className="flex items-center gap-3 text-xs text-pabps-gray-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatDateShort(document.publication_date)}
            </span>
            {document.issuing_direction && (
              <span className="flex items-center gap-1 truncate">
                <Building2 className="w-3 h-3 flex-shrink-0" />
                {document.issuing_direction}
              </span>
            )}
            <span className={cn("px-1.5 py-0.5 rounded text-xs font-medium", getDocTypeColor(document.doc_type))}>
              {getDocTypeLabel(document.doc_type)}
            </span>
          </div>
        </div>

        {/* Téléchargement */}
        {document.file_url && (
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-sm font-semibold text-pabps-blue-800 hover:text-pabps-navy transition-colors flex-shrink-0 px-3 py-2 rounded-lg hover:bg-pabps-gray-100"
            aria-label={`Télécharger ${document.title}`}
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Télécharger</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="card-institutional p-5 flex flex-col group">
      {/* En-tête */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0", getDocTypeColor(document.doc_type))}>
          <DocTypeIcon docType={document.doc_type} className="w-5 h-5" />
        </div>
        <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full border", getDocTypeColor(document.doc_type))}>
          {getDocTypeLabel(document.doc_type)}
        </span>
      </div>

      {/* Titre */}
      <h3 className="font-semibold text-pabps-navy-800 text-sm leading-snug mb-2 line-clamp-2 flex-1">
        {document.title}
      </h3>

      {/* Référence */}
      {document.reference && (
        <p className="text-xs text-pabps-gray-500 font-mono mb-2">{document.reference}</p>
      )}

      {/* Description */}
      {document.description && (
        <p className="text-xs text-pabps-gray-600 leading-relaxed line-clamp-2 mb-3">
          {document.description}
        </p>
      )}

      {/* Catégorie & date */}
      <div className="flex items-center justify-between text-xs text-pabps-gray-500 mb-4 mt-auto pt-3 border-t border-pabps-gray-100">
        <span className="bg-pabps-gray-100 px-2 py-0.5 rounded-full">
          {document.category.name}
        </span>
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {formatDateShort(document.publication_date)}
        </span>
      </div>

      {/* Téléchargement */}
      {document.file_url ? (
        <button
          onClick={handleDownload}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-pabps-navy text-white text-sm font-semibold rounded-lg hover:bg-pabps-navy-700 transition-colors group-hover:bg-pabps-blue-800"
          aria-label={`Télécharger ${document.title}`}
        >
          <Download className="w-4 h-4" />
          Télécharger
        </button>
      ) : (
        <div className="w-full py-2.5 px-4 bg-pabps-gray-100 text-pabps-gray-400 text-sm text-center rounded-lg cursor-not-allowed">
          Fichier indisponible
        </div>
      )}
    </div>
  );
}
