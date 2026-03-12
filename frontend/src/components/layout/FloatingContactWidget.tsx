"use client";

// =============================================================================
// PABPS — Widget flottant : Call Center + WhatsApp Live
// =============================================================================

import { useState } from "react";
import Link from "next/link";
import { Phone, X, MessageCircle, Mail } from "lucide-react";

interface FloatingContactWidgetProps {
  phone?: string;
  whatsapp?: string;
  email?: string;
  contactUrl?: string;
}

export default function FloatingContactWidget({
  phone,
  whatsapp,
  email,
  contactUrl,
}: FloatingContactWidgetProps) {
  const [open, setOpen] = useState(false);

  // Numéro WhatsApp : utilise whatsapp en priorité, sinon phone comme fallback
  const waNumber = (whatsapp || phone || "").replace(/\s+/g, "");

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">

      {/* ── Panel déployé ── */}
      {open && (
        <div
          className="mb-1 w-72 rounded-2xl border border-white/30 shadow-2xl overflow-hidden"
          style={{ background: "rgba(10,35,66,0.92)", backdropFilter: "blur(16px)" }}
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <div>
                <p className="text-white font-bold text-sm leading-tight">Nous contacter</p>
                <p className="text-white/45 text-xs mt-0.5">Disponible du lundi au vendredi · 8h–17h</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="p-3 flex flex-col gap-2">

            {/* WhatsApp */}
            {waNumber && (
              <a
                href={`https://wa.me/${waNumber}?text=Bonjour%20PABPS%2C%20j%27ai%20une%20question.`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:scale-[1.02]"
                style={{ background: "rgba(37,211,102,0.15)", border: "1px solid rgba(37,211,102,0.25)" }}
              >
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "#25D366" }}>
                  <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-bold text-sm">Chat WhatsApp</p>
                  <p className="text-white/50 text-xs">Réponse en quelques minutes</p>
                </div>
              </a>
            )}

            {/* Téléphone */}
            {phone && (
              <a
                href={`tel:${phone}`}
                className="group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:scale-[1.02]"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}
              >
                <div className="w-9 h-9 rounded-lg bg-pabps-gold/20 border border-pabps-gold/30 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-4 h-4 text-pabps-gold" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">Call Center</p>
                  <p className="text-pabps-gold text-xs font-mono">{phone}</p>
                </div>
              </a>
            )}

            {/* Email */}
            {email && (
              <a
                href={`mailto:${email}`}
                className="group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:scale-[1.02]"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)" }}
              >
                <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: "rgba(99,102,241,0.25)", border: "1px solid rgba(99,102,241,0.3)" }}>
                  <Mail className="w-4 h-4 text-indigo-300" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">Email</p>
                  <p className="text-white/50 text-xs truncate max-w-[140px]">{email}</p>
                </div>
              </a>
            )}

            {/* Formulaire de contact */}
            {contactUrl && (
              <Link
                href={contactUrl}
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors"
                style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.1)" }}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Formulaire de contact
              </Link>
            )}
          </div>
        </div>
      )}

      {/* ── Bouton principal ── */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Fermer le panneau de contact" : "Ouvrir le panneau de contact"}
        aria-expanded={open}
        className="relative w-14 h-14 rounded-full text-white shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-transparent"
        style={{ background: "linear-gradient(135deg, #0A2342 0%, #1565C0 100%)" }}
      >
        {/* Pulse ring — visible quand fermé */}
        {!open && (
          <span className="absolute inset-0 rounded-full animate-ping opacity-20"
            style={{ background: "#1565C0" }} />
        )}
        <span className="relative flex items-center justify-center">
          {open
            ? <X className="w-5 h-5" />
            : <Phone className="w-5 h-5" />
          }
        </span>

        {/* Badge "En ligne" */}
        {!open && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-400 border-2 border-white flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-white" />
          </span>
        )}
      </button>

    </div>
  );
}
