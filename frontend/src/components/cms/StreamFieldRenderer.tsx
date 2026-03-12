// =============================================================================
// PABPS — Rendu StreamField
// Convertit les blocs de contenu Wagtail en JSX
// =============================================================================

import Image from "next/image";
import { Info, AlertTriangle, CheckCircle, Minus, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AnyStreamBlock } from "@/types";

interface StreamFieldRendererProps {
  blocks: AnyStreamBlock[];
  className?: string;
}

export default function StreamFieldRenderer({
  blocks,
  className,
}: StreamFieldRendererProps) {
  if (!blocks || blocks.length === 0) return null;

  return (
    <div className={cn("space-y-6", className)}>
      {blocks.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </div>
  );
}

function BlockRenderer({ block }: { block: AnyStreamBlock }) {
  switch (block.type) {
    case "paragraph":
      return (
        <div
          className="prose-institutional"
          dangerouslySetInnerHTML={{ __html: block.value as string }}
        />
      );

    case "raw_html":
      return (
        <div
          className="prose-institutional max-w-none"
          dangerouslySetInnerHTML={{ __html: block.value as string }}
        />
      );

    case "image": {
      const v = block.value as { image: { medium?: string; large?: string; alt?: string; title?: string } | null; caption: string; alt: string };
      if (!v.image?.medium) return null;
      return (
        <figure className="my-8">
          <div className="relative rounded-xl overflow-hidden bg-pabps-gray-100 aspect-video">
            <Image
              src={v.image.medium}
              alt={v.alt || v.image.alt || v.image.title || ""}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 800px"
            />
          </div>
          {v.caption && (
            <figcaption className="text-sm text-pabps-gray-500 text-center mt-2 italic">
              {v.caption}
            </figcaption>
          )}
        </figure>
      );
    }

    case "highlight": {
      const v = block.value as { style: string; title: string; content: string };
      const styles: Record<string, { bg: string; border: string; icon: React.ReactNode }> = {
        info: { bg: "bg-blue-50", border: "border-blue-200", icon: <Info className="w-5 h-5 text-blue-600" /> },
        warning: { bg: "bg-amber-50", border: "border-amber-200", icon: <AlertTriangle className="w-5 h-5 text-amber-600" /> },
        success: { bg: "bg-green-50", border: "border-green-200", icon: <CheckCircle className="w-5 h-5 text-green-600" /> },
        neutral: { bg: "bg-pabps-gray-50", border: "border-pabps-gray-200", icon: <Minus className="w-5 h-5 text-pabps-gray-500" /> },
      };
      const s = styles[v.style] ?? styles.info!;
      return (
        <div className={cn("rounded-xl border p-5", s.bg, s.border)}>
          <div className="flex gap-3">
            <div className="flex-shrink-0 mt-0.5">{s.icon}</div>
            <div>
              {v.title && <h4 className="font-semibold mb-1 text-pabps-navy-800">{v.title}</h4>}
              <div className="prose-institutional text-sm" dangerouslySetInnerHTML={{ __html: v.content }} />
            </div>
          </div>
        </div>
      );
    }

    case "cta": {
      const v = block.value as { text: string; url: string; style: "primary" | "secondary" | "gold" };
      if (!v.url) return null;
      const styleMap = { primary: "btn-primary", secondary: "btn-secondary", gold: "btn-gold" };
      return (
        <div className="my-6">
          <a href={v.url} className={styleMap[v.style] ?? "btn-primary"}>
            {v.text}
          </a>
        </div>
      );
    }

    case "document": {
      const v = block.value as { url?: string; title?: string; filename?: string } | null;
      if (!v?.url) return null;
      return (
        <div className="flex items-center gap-3 p-4 rounded-xl border border-pabps-gray-200 bg-pabps-gray-50">
          <Download className="w-5 h-5 text-pabps-navy flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-pabps-navy-800 truncate">{v.title || v.filename}</p>
          </div>
          <a
            href={v.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary text-sm px-4 py-2"
          >
            Télécharger
          </a>
        </div>
      );
    }

    case "table": {
      const v = block.value as { data?: string[][]; first_row_is_table_header?: boolean };
      if (!v.data || v.data.length === 0) return null;
      const [header, ...rows] = v.first_row_is_table_header
        ? [v.data[0], ...v.data.slice(1)]
        : [null, ...v.data];
      return (
        <div className="overflow-x-auto rounded-xl border border-pabps-gray-200">
          <table className="table-institutional">
            {header && (
              <thead>
                <tr>
                  {header.map((cell, i) => (
                    <th key={i}>{cell}</th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {row?.map((cell, ci) => (
                    <td key={ci}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case "key_figures": {
      const figures = block.value as unknown as Array<{ value: string; unit: string; label: string; icon: string }>;
      if (!Array.isArray(figures)) return null;
      return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-8">
          {figures.map((fig, i) => (
            <div key={i} className="text-center p-5 rounded-xl bg-pabps-navy/5 border border-pabps-navy/10">
              <div className="text-3xl font-bold text-pabps-navy-800">
                {fig.value}
                {fig.unit && <span className="text-lg ml-0.5">{fig.unit}</span>}
              </div>
              <div className="text-sm text-pabps-gray-600 mt-1">{fig.label}</div>
            </div>
          ))}
        </div>
      );
    }

    default:
      return null;
  }
}
