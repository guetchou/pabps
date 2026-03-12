"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Mail,
  Menu,
  Phone,
  Search,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NavigationAction, NavigationItem, SiteConfig } from "@/types";

function normalizeNavUrl(url: string): string {
  return ((url || "").split("#")[0] ?? "").split("?")[0] ?? "";
}

function isPathActive(pathname: string, targetUrl: string): boolean {
  if (!targetUrl.startsWith("/")) return false;

  const normalizedPath = normalizeNavUrl(pathname);
  const normalizedTarget = normalizeNavUrl(targetUrl);

  if (!normalizedTarget) return false;

  return normalizedPath === normalizedTarget || normalizedPath.startsWith(`${normalizedTarget}/`);
}

function getNavKey(item: NavigationItem, index: number): string {
  return `${index}-${item.title}-${item.url || "#"}`;
}

function isNavigableUrl(url: string | null | undefined): boolean {
  return Boolean(url && url !== "#");
}

function findFirstNavigableUrl(item: NavigationItem): string {
  if (isNavigableUrl(item.url)) return item.url;
  if (item.cta_primary?.url) return item.cta_primary.url;
  if (item.cta_secondary?.url) return item.cta_secondary.url;

  for (const child of item.children || []) {
    const resolvedUrl = findFirstNavigableUrl(child);
    if (isNavigableUrl(resolvedUrl)) {
      return resolvedUrl;
    }
  }

  return "";
}

function getPrimaryItemUrl(item: NavigationItem): string {
  return findFirstNavigableUrl(item);
}

function getFlattenedMenuLinks(item: NavigationItem): NavigationItem[] {
  const links: NavigationItem[] = [];
  const seen = new Set<string>();

  const visit = (node: NavigationItem) => {
    const children = node.children || [];

    if (children.length > 0) {
      children.forEach(visit);
      return;
    }

    if (!isNavigableUrl(node.url)) {
      return;
    }

    const key = `${node.title}::${node.url}`;
    if (seen.has(key)) {
      return;
    }

    seen.add(key);
    links.push(node);
  };

  visit(item);
  return links;
}

function hasMegaContent(item: NavigationItem): boolean {
  return (
    item.layout_type === "mega" ||
    Boolean(item.summary) ||
    Boolean(item.quick_links?.length) ||
    Boolean(item.data_widgets?.length) ||
    Boolean(item.promo_card) ||
    Boolean(item.children?.some((child) => child.children && child.children.length > 0))
  );
}

function hasSimpleChildren(item: NavigationItem): boolean {
  return Boolean(item.children?.length) && !hasMegaContent(item);
}

function isActionActive(pathname: string, action: NavigationAction | null): boolean {
  if (!action) return false;
  return isPathActive(pathname, action.url);
}

function MegaPanel({
  item,
  pathname,
  onClose,
}: {
  item: NavigationItem;
  pathname: string;
  onClose: () => void;
}) {
  const links = getFlattenedMenuLinks(item);
  const useTwoColumns = links.length > 8;

  return (
    <div className="absolute left-0 top-full z-50 hidden pt-2 lg:block">
      <div className={cn(
        "overflow-hidden border border-pabps-gray-200 bg-white/95 backdrop-blur-sm shadow-[0_14px_30px_rgba(10,35,66,0.08)]",
        useTwoColumns ? "w-[420px]" : "w-[260px]"
      )}>
        <div className="max-h-[52vh] overflow-y-auto px-4 py-3">
          <div className={cn(useTwoColumns ? "columns-2 gap-8" : "space-y-0.5")}>
            {links.map((link, index) => (
              <Link
                key={`${item.title}-link-${index}-${link.title}`}
                href={link.url}
                onClick={onClose}
                className={cn(
                  "block break-inside-avoid py-0.5 text-[0.88rem] leading-5 transition",
                  isPathActive(pathname, link.url)
                    ? "font-semibold text-pabps-navy"
                    : "text-pabps-blue-800 hover:text-pabps-navy"
                )}
              >
                {link.title}
              </Link>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}

function MobileMegaPanel({
  item,
  pathname,
  onBack,
  onClose,
}: {
  item: NavigationItem;
  pathname: string;
  onBack: () => void;
  onClose: () => void;
}) {
  const links = getFlattenedMenuLinks(item);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600">
          <ArrowLeft className="h-4 w-4" />
          Retour
        </button>
        <button type="button" onClick={onClose} className="rounded-full border border-slate-200 p-2 text-slate-500">
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="rounded-[24px] border border-pabps-gray-200 bg-[linear-gradient(180deg,#0b1f3a_0%,#133354_100%)] p-5 text-white">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-pabps-gold/80">Rubrique</p>
        <h3 className="mt-3 text-2xl font-extrabold">{item.title}</h3>
        <div className="mt-5 flex flex-wrap gap-3">
          {isNavigableUrl(getPrimaryItemUrl(item)) ? (
            <Link
              href={getPrimaryItemUrl(item)}
              onClick={onClose}
              className="rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white"
            >
              Vue d'ensemble
            </Link>
          ) : null}
        </div>
      </div>

      <div className="rounded-[24px] border border-pabps-gray-200 bg-white p-4">
        <div className="space-y-1">
          {links.map((link, index) => (
            <Link
              key={`${item.title}-mobile-link-${index}-${link.title}`}
              href={link.url}
              onClick={onClose}
              className={cn(
                "block py-2 text-[1.02rem] leading-6 transition",
                isPathActive(pathname, link.url)
                  ? "font-semibold text-pabps-navy"
                  : "text-pabps-blue-800 hover:text-pabps-navy"
              )}
            >
              {link.title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

interface HeaderProps {
  config: SiteConfig | null;
}

export default function Header({ config }: HeaderProps) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLDivElement>(null);

  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobilePanelItem, setMobilePanelItem] = useState<NavigationItem | null>(null);
  const [openMegaKey, setOpenMegaKey] = useState<string | null>(null);
  const [openSimpleKey, setOpenSimpleKey] = useState<string | null>(null);

  const siteName = config?.settings?.site_name || "PABPS";
  const phone = config?.settings?.contact_phone || "";
  const email = config?.settings?.contact_email || "";
  const logo = config?.settings?.logo;
  const searchEnabled = config?.settings?.header_search_enabled ?? true;
  const searchButtonLabel = config?.settings?.header_search_button_label?.trim() || "Rechercher";
  const searchPlaceholder =
    config?.settings?.header_search_placeholder?.trim() || "Rechercher dans le portail PABPS...";
  const searchSubmitLabel = config?.settings?.header_search_submit_label?.trim() || "Lancer la recherche";
  const languageLabel = config?.settings?.header_language_label?.trim() || "";
  const languageUrl = config?.settings?.header_language_url?.trim() || "";
  const navItems = Array.isArray(config?.navigation?.items) ? config.navigation.items : [];
  const utilityLinks = useMemo(
    () =>
      Array.isArray(config?.utility_navigation?.items)
        ? config.utility_navigation.items.filter((item) => item.url)
        : [],
    [config?.utility_navigation?.items]
  );

  useEffect(() => {
    setMobileOpen(false);
    setMobilePanelItem(null);
    setOpenMegaKey(null);
    setOpenSimpleKey(null);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMegaKey(null);
        setOpenSimpleKey(null);
        setSearchOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenMegaKey(null);
        setOpenSimpleKey(null);
        setSearchOpen(false);
        setMobileOpen(false);
        setMobilePanelItem(null);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleSearch = (event: React.FormEvent) => {
    event.preventDefault();
    if (searchQuery.trim().length >= 2) {
      window.location.href = `/recherche?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  const isActive = (url: string) => isPathActive(pathname, url);
  const isItemActive = (item: NavigationItem): boolean =>
    isActive(item.url) ||
    item.children?.some((child) => isItemActive(child)) === true ||
    isActionActive(pathname, item.cta_primary) ||
    isActionActive(pathname, item.cta_secondary);

  return (
    <>
      <div className="hidden lg:block bg-pabps-navy-950 text-xs text-pabps-gray-300">
        <div className="container-site flex items-center justify-between py-2">
          <div className="flex items-center gap-4">
            <span className="font-medium text-pabps-gray-400">{siteName}</span>
            {phone ? (
              <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Phone className="h-3 w-3" />
                {phone}
              </a>
            ) : null}
            {email ? (
              <a href={`mailto:${email}`} className="flex items-center gap-1.5 hover:text-white transition-colors">
                <Mail className="h-3 w-3" />
                {email}
              </a>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            {utilityLinks.map((link) => (
              <Link
                key={`${link.title}-${link.url}`}
                href={link.url}
                className={cn(
                  "rounded-full border px-3 py-1.5 font-semibold transition",
                  link.is_highlighted
                    ? "border-pabps-gold/40 bg-pabps-gold/10 text-white hover:border-pabps-gold hover:bg-pabps-gold/20"
                    : "border-white/10 text-pabps-gray-200 hover:border-white/25 hover:text-white"
                )}
              >
                {link.title}
              </Link>
            ))}
            {languageLabel && languageUrl ? (
              <Link
                href={languageUrl}
                className="rounded-full border border-white/10 px-3 py-1.5 font-semibold text-pabps-gray-200 transition hover:border-white/25 hover:text-white"
              >
                {languageLabel}
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <header
        ref={headerRef}
        onMouseLeave={() => {
          setOpenMegaKey(null);
          setOpenSimpleKey(null);
        }}
        className={cn(
          "sticky top-0 z-50 w-full transition-all duration-300",
          isScrolled
            ? "border-b border-pabps-gray-200 bg-white/98 shadow-nav backdrop-blur-md"
            : "border-b border-pabps-gray-200 bg-white"
        )}
      >
        <div className="container-site">
          <div className="flex h-20 items-center justify-between">
            <Link href="/" className="flex items-center gap-3 flex-shrink-0" aria-label={`${siteName} — Accueil`}>
              {logo?.url ? (
                <Image src={logo.url} alt="Logo PABPS" width={150} height={60} className="h-12 w-auto object-contain" priority />
              ) : (
                <Image src="/images/logo-pabps.svg" alt="Logo PABPS" width={52} height={52} className="h-13 w-13 object-contain" priority />
              )}
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Navigation principale">
              {navItems.map((item, index) => {
                const itemKey = getNavKey(item, index);
                const primaryUrl = getPrimaryItemUrl(item);
                const canNavigate = isNavigableUrl(primaryUrl);
                const mega = hasMegaContent(item);
                const simple = hasSimpleChildren(item);

                return (
                  <div
                    key={itemKey}
                    className="relative"
                    onMouseEnter={() => {
                      if (mega) {
                        setOpenMegaKey(itemKey);
                        setOpenSimpleKey(null);
                      }
                    }}
                  >
                    {mega ? (
                      <>
                        <div className={cn("flex items-center rounded-none border-b-2 border-transparent transition", isItemActive(item) ? "border-pabps-blue-800 text-pabps-navy" : "text-slate-700 hover:border-pabps-gray-300 hover:text-pabps-navy")}>
                          {canNavigate ? (
                            <Link href={primaryUrl} className="px-3 py-5 text-sm font-semibold" aria-current={isItemActive(item) ? "page" : undefined}>
                              {item.title}
                            </Link>
                          ) : (
                            <span className="px-3 py-5 text-sm font-semibold">{item.title}</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setOpenMegaKey((current) => (current === itemKey ? null : itemKey))}
                            className="pr-3 py-5"
                            aria-expanded={openMegaKey === itemKey}
                            aria-haspopup="true"
                            aria-label={`Afficher le menu ${item.title}`}
                          >
                            <ChevronDown className={cn("h-4 w-4 transition-transform", openMegaKey === itemKey && "rotate-180")} />
                          </button>
                        </div>
                        {openMegaKey === itemKey ? <MegaPanel item={item} pathname={pathname} onClose={() => setOpenMegaKey(null)} /> : null}
                      </>
                    ) : simple ? (
                      <>
                        <div
                          className={cn(
                            "flex items-center gap-1 rounded-none border-b-2 border-transparent transition",
                            isItemActive(item)
                              ? "border-pabps-blue-800 text-pabps-navy"
                              : "text-slate-700 hover:border-pabps-gray-300 hover:text-pabps-navy"
                          )}
                        >
                          {canNavigate ? (
                            <Link
                              href={primaryUrl}
                              className="px-3 py-5 text-sm font-semibold"
                              aria-current={isItemActive(item) ? "page" : undefined}
                            >
                              {item.title}
                            </Link>
                          ) : (
                            <span className="px-3 py-5 text-sm font-semibold">{item.title}</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setOpenSimpleKey((current) => (current === itemKey ? null : itemKey))}
                            className="pr-3 py-5"
                            aria-expanded={openSimpleKey === itemKey}
                            aria-haspopup="true"
                            aria-label={`Afficher le sous-menu ${item.title}`}
                          >
                            <ChevronDown className={cn("h-4 w-4 transition-transform", openSimpleKey === itemKey && "rotate-180")} />
                          </button>
                        </div>
                        {openSimpleKey === itemKey ? (
                          <div className="absolute left-0 top-full mt-1 min-w-56 rounded-2xl border border-pabps-gray-200 bg-white p-2 shadow-nav">
                            {(item.children || []).map((child, childIndex) => (
                              <Link
                                key={`${itemKey}-child-${childIndex}-${child.title}`}
                                href={child.url}
                                className={cn(
                                  "block rounded-xl px-3 py-2.5 text-sm transition",
                                  isActive(child.url)
                                    ? "bg-pabps-gray-100 font-semibold text-pabps-navy"
                                    : "text-slate-700 hover:bg-pabps-gray-50 hover:text-pabps-navy"
                                )}
                              >
                                {child.title}
                              </Link>
                            ))}
                          </div>
                        ) : null}
                      </>
                    ) : item.is_highlighted ? (
                      <Link href={item.url} className="btn-primary text-sm px-4 py-2">
                        {item.title}
                      </Link>
                    ) : (
                      <Link
                        href={item.url}
                        className={cn(
                          "rounded-none border-b-2 border-transparent px-3 py-5 text-sm font-semibold transition",
                          isItemActive(item)
                            ? "border-pabps-blue-800 text-pabps-navy"
                            : "text-slate-700 hover:border-pabps-gray-300 hover:text-pabps-navy"
                        )}
                        aria-current={isItemActive(item) ? "page" : undefined}
                      >
                        {item.title}
                      </Link>
                    )}
                  </div>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              {searchEnabled ? (
                <button
                  type="button"
                  onClick={() => setSearchOpen((current) => !current)}
                  className="rounded-xl p-2 text-pabps-gray-600 transition hover:bg-pabps-gray-100 hover:text-pabps-navy"
                  aria-label={searchButtonLabel}
                >
                  <Search className="h-5 w-5" />
                </button>
              ) : null}

              <button
                type="button"
                onClick={() => setMobileOpen((current) => !current)}
                className="rounded-xl p-2 text-pabps-gray-600 transition hover:bg-pabps-gray-100 hover:text-pabps-navy lg:hidden"
                aria-label={mobileOpen ? "Fermer le menu" : "Ouvrir le menu"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {searchEnabled && searchOpen ? (
            <div className="animate-fade-in border-t border-pabps-gray-200 py-3">
              <form onSubmit={handleSearch} className="relative mx-auto max-w-xl">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={searchPlaceholder}
                  className="form-input pl-4 pr-12 text-sm"
                  autoFocus
                  minLength={2}
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-pabps-gray-400 transition hover:text-pabps-navy"
                  aria-label={searchSubmitLabel}
                >
                  <Search className="h-4 w-4" />
                </button>
              </form>
            </div>
          ) : null}
        </div>

        {mobileOpen ? (
          <div className="border-t border-pabps-gray-200 bg-[#f5f8fb] lg:hidden">
            <div className="container-site py-4">
              {mobilePanelItem ? (
                <MobileMegaPanel
                  item={mobilePanelItem}
                  pathname={pathname}
                  onBack={() => setMobilePanelItem(null)}
                  onClose={() => {
                    setMobileOpen(false);
                    setMobilePanelItem(null);
                  }}
                />
              ) : (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2 pb-2">
                    {utilityLinks.map((link) => (
                      <Link
                        key={`${link.title}-${link.url}`}
                        href={link.url}
                        onClick={() => setMobileOpen(false)}
                        className={cn(
                          "rounded-full border bg-white px-3 py-1.5 text-xs font-semibold",
                          link.is_highlighted
                            ? "border-pabps-navy text-pabps-navy"
                            : "border-slate-200 text-slate-700"
                        )}
                      >
                        {link.title}
                      </Link>
                    ))}
                    {languageLabel && languageUrl ? (
                      <Link
                        href={languageUrl}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
                      >
                        {languageLabel}
                      </Link>
                    ) : null}
                  </div>

                  <div className="space-y-2">
                    {navItems.map((item, index) => {
                      const itemKey = getNavKey(item, index);
                      const primaryUrl = getPrimaryItemUrl(item);
                      const canNavigate = isNavigableUrl(primaryUrl);
                      const mega = hasMegaContent(item);

                      return mega ? (
                        <div
                          key={itemKey}
                          className={cn(
                            "flex items-center justify-between rounded-[24px] border bg-white transition",
                            isItemActive(item)
                              ? "border-pabps-navy text-pabps-navy"
                              : "border-slate-200 text-slate-800"
                          )}
                        >
                          {canNavigate ? (
                            <Link
                              href={primaryUrl}
                              onClick={() => setMobileOpen(false)}
                              className="min-w-0 flex-1 px-4 py-4 text-base font-black"
                            >
                              {item.title}
                            </Link>
                          ) : (
                            <span className="min-w-0 flex-1 px-4 py-4 text-base font-black">{item.title}</span>
                          )}
                          <button
                            type="button"
                            onClick={() => setMobilePanelItem(item)}
                            className="px-4 py-4"
                            aria-label={`Afficher le menu ${item.title}`}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <Link
                          key={itemKey}
                          href={item.url}
                          onClick={() => setMobileOpen(false)}
                          className={cn(
                            "flex items-center justify-between rounded-[24px] border px-4 py-4 text-base font-black transition",
                            isItemActive(item)
                              ? "border-pabps-navy bg-white text-pabps-navy"
                              : "border-slate-200 bg-white text-slate-800"
                          )}
                        >
                          <span>{item.title}</span>
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      );
                    })}
                  </div>

                  <div className="rounded-3xl border border-slate-200 bg-white p-4 text-sm text-slate-600">
                    {phone ? (
                      <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-2 py-2">
                        <Phone className="h-4 w-4" />
                        {phone}
                      </a>
                    ) : null}
                    {email ? (
                      <a href={`mailto:${email}`} className="flex items-center gap-2 py-2">
                        <Mail className="h-4 w-4" />
                        {email}
                      </a>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}
      </header>
    </>
  );
}
