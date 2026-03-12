// =============================================================================
// PABPS — Layout des pages publiques
// Inclut Header + Footer + chargement config globale
// =============================================================================

import { getSiteConfig } from "@/lib/api";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SocialFloatBar from "@/components/layout/SocialFloatBar";
import FloatingContactWidget from "@/components/layout/FloatingContactWidget";
import type { SiteConfig } from "@/types";

// Chargement de la config globale (mis en cache côté serveur)
async function loadSiteConfig(): Promise<SiteConfig | null> {
  try {
    return await getSiteConfig();
  } catch {
    return null;
  }
}

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const config = await loadSiteConfig();

  return (
    <>
      <Header config={config} />
      <SocialFloatBar config={config} />
      <main id="main-content" tabIndex={-1} className="outline-none min-h-screen">
        {children}
      </main>
      <Footer config={config} />
      <FloatingContactWidget
        phone={config?.settings?.contact_phone}
        whatsapp={config?.settings?.contact_whatsapp}
        email={config?.settings?.contact_email}
        contactUrl={config?.settings?.contact_page_url}
      />
    </>
  );
}
