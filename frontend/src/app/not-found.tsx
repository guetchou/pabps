"use client";

import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-pabps-gray-50 flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-lg">
        {/* Code erreur */}
        <div className="mb-6">
          <span className="text-8xl font-bold text-pabps-navy-800 opacity-20 select-none">404</span>
        </div>

        {/* Divider */}
        <div className="section-divider mx-auto mb-6" />

        <h1 className="text-2xl font-bold text-pabps-navy-800 mb-3">
          Page introuvable
        </h1>
        <p className="text-pabps-gray-600 mb-8 leading-relaxed">
          La page que vous recherchez n'existe pas ou a été déplacée.
          Utilisez les liens ci-dessous pour reprendre votre navigation.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="btn-primary">
            <Home className="w-4 h-4" />
            Accueil
          </Link>
          <button
            onClick={() => history.back()}
            className="btn-secondary"
          >
            <ArrowLeft className="w-4 h-4" />
            Retour
          </button>
        </div>
      </div>
    </div>
  );
}
