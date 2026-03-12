"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Facebook,
  Leaf,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Ship,
  Twitter,
  Youtube,
} from "lucide-react";
import type { NavigationItem, NavigationMenu, SiteConfig } from "@/types";

interface FooterProps {
  config: SiteConfig | null;
}

type FooterLinkItem = Pick<NavigationItem, "title" | "url" | "open_in_new_tab">;

function flattenFooterItems(items: NavigationItem[]): FooterLinkItem[] {
  return items.flatMap((item) => {
    const current: FooterLinkItem[] = item.url && item.url !== "#"
      ? [{ title: item.title, url: item.url, open_in_new_tab: item.open_in_new_tab }]
      : [];

    const children = (item.children ?? [])
      .filter((child) => child.url && child.url !== "#")
      .map((child) => ({
        title: child.title,
        url: child.url,
        open_in_new_tab: child.open_in_new_tab,
      }));

    return [...current, ...children];
  });
}

function FooterMenuColumn({ menu }: { menu: NavigationMenu }) {
  const links = flattenFooterItems(menu.items);

  if (!menu.title || links.length === 0) {
    return null;
  }

  return (
    <div>
      <h3 className="text-white font-bold text-xs uppercase tracking-[0.15em] mb-5 pb-2 border-b border-white/10">
        {menu.title}
      </h3>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={`${menu.slug}-${link.title}-${link.url}`}>
            <Link
              href={link.url}
              target={link.open_in_new_tab ? "_blank" : undefined}
              rel={link.open_in_new_tab ? "noopener noreferrer" : undefined}
              className="text-sm text-white/40 hover:text-white transition-colors flex items-center gap-1.5 group"
            >
              <span className="w-1 h-1 rounded-full bg-pabps-gold/50 group-hover:bg-pabps-gold flex-shrink-0 transition-colors" />
              {link.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`PABPS sur ${label}`}
      className="w-9 h-9 rounded-xl flex items-center justify-center text-white/40 hover:text-white transition-all"
      style={{ background: "rgba(255,255,255,0.06)" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = "#1565C0"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.06)"; }}
    >
      {children}
    </a>
  );
}

export default function Footer({ config }: FooterProps) {
  const s = config?.settings;
  const footerColumns = [
    config?.footer_navigation?.column_1,
    config?.footer_navigation?.column_2,
    config?.footer_navigation?.column_3,
  ].filter(Boolean) as NavigationMenu[];
  const legalLinks = flattenFooterItems(config?.footer_navigation?.legal?.items ?? []);
  const contactPageUrl = s?.contact_page_url || "";
  const showFooterCta = Boolean(s?.footer_cta_title || s?.footer_cta_text || (contactPageUrl && s?.footer_cta_button_label));

  return (
    <footer aria-label="Pied de page" style={{ background: "#071830" }}>
      {showFooterCta && (
        <div
          style={{
            background: "linear-gradient(135deg, #0A2342 0%, #0D3567 60%, #1565C0 100%)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div className="container-site py-12">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-12 h-12 rounded-2xl bg-pabps-gold/20 border border-pabps-gold/30 flex items-center justify-center flex-shrink-0">
                  <Ship className="w-6 h-6 text-pabps-gold" />
                </div>
                <div>
                  {s?.footer_cta_title && (
                    <h2 className="text-xl font-extrabold text-white leading-tight">
                      {s.footer_cta_title}
                    </h2>
                  )}
                  {s?.footer_cta_text && (
                    <p className="text-white/50 text-sm mt-0.5">
                      {s.footer_cta_text}
                    </p>
                  )}
                </div>
              </div>
              {contactPageUrl && s?.footer_cta_button_label && (
                <Link
                  href={contactPageUrl}
                  className="inline-flex items-center gap-2 bg-pabps-gold hover:bg-amber-500 text-white font-bold px-7 py-3 rounded-xl transition-colors flex-shrink-0 shadow-lg"
                >
                  {s.footer_cta_button_label}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="container-site py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1">
            <div className="mb-5">
              {s?.logo?.url ? (
                <Image
                  src={s.logo.url}
                  alt={s.site_name || "Logo"}
                  width={72}
                  height={72}
                  className="h-16 w-16 object-contain brightness-0 invert opacity-90"
                />
              ) : (
                <div className="text-white font-bold text-lg tracking-tight">
                  {s?.site_name || "PABPS"}
                </div>
              )}
            </div>

            {s?.site_tagline && (
              <p className="text-sm text-white/40 leading-relaxed mb-6">
                {s.site_tagline}
              </p>
            )}

            {(s?.eco_badge_text || s?.eco_commitment_text) && (
              <div className="mb-6">
                <div className="inline-flex items-center gap-2 text-emerald-300 bg-emerald-900/30 border border-emerald-700/40 rounded-full px-3 py-1.5 text-xs font-semibold uppercase tracking-wide">
                  <Leaf className="w-3.5 h-3.5" />
                  {s?.eco_badge_text}
                </div>
              </div>
            )}

            <div className="space-y-2.5 text-sm">
              {(s?.contact_address || s?.contact_po_box) && (
                <div className="flex gap-2.5 text-white/50">
                  <MapPin className="w-4 h-4 text-pabps-gold mt-0.5 flex-shrink-0" />
                  <div>
                    {s?.contact_address && <div>{s.contact_address}</div>}
                    {s?.contact_po_box && <div className="text-white/35">BP {s.contact_po_box}</div>}
                  </div>
                </div>
              )}
              {s?.contact_phone && (
                <a href={`tel:${s.contact_phone}`} className="flex items-center gap-2.5 text-white/50 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 text-pabps-gold flex-shrink-0" />
                  {s.contact_phone}
                </a>
              )}
              {s?.contact_email && (
                <a href={`mailto:${s.contact_email}`} className="flex items-center gap-2.5 text-white/50 hover:text-white transition-colors">
                  <Mail className="w-4 h-4 text-pabps-gold flex-shrink-0" />
                  {s.contact_email}
                </a>
              )}
            </div>

            <div className="flex items-center gap-2.5 mt-6">
              {s?.social_facebook && <SocialLink href={s.social_facebook} label="Facebook"><Facebook className="w-4 h-4" /></SocialLink>}
              {s?.social_linkedin && <SocialLink href={s.social_linkedin} label="LinkedIn"><Linkedin className="w-4 h-4" /></SocialLink>}
              {s?.social_twitter && <SocialLink href={s.social_twitter} label="Twitter / X"><Twitter className="w-4 h-4" /></SocialLink>}
              {s?.social_youtube && <SocialLink href={s.social_youtube} label="YouTube"><Youtube className="w-4 h-4" /></SocialLink>}
            </div>
          </div>

          {footerColumns.map((menu) => (
            <FooterMenuColumn key={menu.slug} menu={menu} />
          ))}
        </div>
      </div>

      <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="container-site py-5">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/25">
            <p>{s?.footer_legal_text || ""}</p>
            {legalLinks.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-4">
                {legalLinks.map((link) => (
                  <Link
                    key={`legal-${link.title}-${link.url}`}
                    href={link.url}
                    target={link.open_in_new_tab ? "_blank" : undefined}
                    rel={link.open_in_new_tab ? "noopener noreferrer" : undefined}
                    className="hover:text-white transition-colors"
                  >
                    {link.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
