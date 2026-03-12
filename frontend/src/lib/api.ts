// =============================================================================
// PABPS — Client API
// Fonctions de fetch typées pour communiquer avec le backend Django/DRF
// =============================================================================

import type {
  ContactFormData,
  ContactPage,
  DocumentCategory,
  EServiceAttachment,
  EServiceCreateInput,
  EServiceRequest,
  EServiceType,
  FAQPage,
  GovernancePage,
  HomePage,
  IndexPage,
  LibraryDocument,
  NewsCategory,
  NewsDetail,
  NewsListItem,
  OfficialTextDetail,
  OfficialTextListItem,
  OrganisationPage,
  PCSDashboard,
  PaginatedResponse,
  PassengerCarrier,
  PortalAuthResponse,
  PortSiteListItem,
  PortSitePage,
  PortalUser,
  PortalWorkspace,
  PortDataSummary,
  PublicationDetail,
  PublicationListItem,
  SearchResponse,
  ServicePage,
  SiteConfig,
  StandardPage,
  TariffPage,
  TenderDetail,
  TenderListItem,
  HydrologyVigilance,
  VesselMovement,
  Partner,
} from "@/types";

// URL de l'API (côté serveur → variable non-publique, côté client → NEXT_PUBLIC_)
function getApiBaseUrl(): string {
  // En SSR (Server Components), on utilise l'URL interne Docker
  if (typeof window === "undefined") {
    return process.env.NEXT_PUBLIC_API_URL ?? "http://backend:8000";
  }
  // En CSR, on utilise le proxy Next.js (/api/v1/ → rewrites)
  return "";
}

const API_VERSION = "/api/v1";

// ─── Fetch de base ────────────────────────────────────────────────────────────

interface FetchOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  revalidate?: number | false;
  tags?: string[];
}

async function apiFetch<T>(
  path: string,
  { params, revalidate = 300, tags, ...init }: FetchOptions = {}
): Promise<T> {
  const base = getApiBaseUrl();
  const normalizedBase = base.endsWith("/") ? base.slice(0, -1) : base;
  const endpoint = `${API_VERSION}${path}`;

  // Construction des query params
  const query = new URLSearchParams();
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== "") {
        query.set(k, String(v));
      }
    });
  }
  const queryString = query.toString();
  const url = `${normalizedBase}${endpoint}${queryString ? `?${queryString}` : ""}`;

  const isFormData =
    typeof FormData !== "undefined" &&
    init.body instanceof FormData;
  const headers = new Headers(init.headers as HeadersInit);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, {
    ...init,
    headers,
    next: {
      revalidate: revalidate === false ? 0 : revalidate,
      tags,
    },
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: `HTTP ${res.status}` }));
    throw new ApiError(res.status, error);
  }

  return res.json() as Promise<T>;
}

// Variante qui retourne null sur 404 (pour les pages Wagtail optionnelles)
async function apiFetchMaybe<T>(
  path: string,
  options?: FetchOptions
): Promise<T | null> {
  try {
    return await apiFetch<T>(path, options);
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) {
      return null;
    }
    throw e;
  }
}

// ─── Classe d'erreur API ──────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly data: Record<string, unknown>
  ) {
    super(`API Error ${status}`);
    this.name = "ApiError";
  }
}

// =============================================================================
// Endpoints
// =============================================================================

// ─── Configuration du site ───────────────────────────────────────────────────

export async function getSiteConfig(): Promise<SiteConfig> {
  return apiFetch<SiteConfig>("/config/", {
    revalidate: false,
    tags: ["site-config"],
  });
}

// ─── Accueil ─────────────────────────────────────────────────────────────────

export async function getHomePage(): Promise<HomePage | null> {
  return apiFetchMaybe<HomePage>("/home/", {
    revalidate: 300,
    tags: ["home"],
  });
}

export async function getPCSDashboard(): Promise<PCSDashboard | null> {
  return apiFetchMaybe<PCSDashboard>("/port-community-system/dashboard/", {
    revalidate: 60,
    tags: ["pcs-dashboard"],
  });
}

export async function getPortDataSummary(): Promise<PortDataSummary | null> {
  return apiFetchMaybe<PortDataSummary>("/port-data/summary/", {
    revalidate: 300,
    tags: ["port-data-summary"],
  });
}

export async function getHydrologyVigilance(): Promise<HydrologyVigilance | null> {
  return apiFetchMaybe<HydrologyVigilance>("/hydrologie/vigilance/", {
    revalidate: 60,
    tags: ["hydrology-vigilance"],
  });
}

// ─── Pages standard ──────────────────────────────────────────────────────────

export async function getStandardPage(slug: string): Promise<StandardPage | null> {
  return apiFetchMaybe<StandardPage>(`/pages/${slug}/`, {
    revalidate: false,
    tags: [`page-${slug}`],
  });
}

export async function getIndexPage(slug: string): Promise<IndexPage | null> {
  return apiFetchMaybe<IndexPage>(`/index-pages/${slug}/`, {
    revalidate: false,
    tags: [`index-page-${slug}`],
  });
}

// ─── Gouvernance & Organisation ──────────────────────────────────────────────

export async function getGovernancePage(): Promise<GovernancePage | null> {
  return apiFetchMaybe<GovernancePage>("/gouvernance/", {
    revalidate: 3600,
    tags: ["gouvernance"],
  });
}

export async function getOrganisationPage(): Promise<OrganisationPage | null> {
  return apiFetchMaybe<OrganisationPage>("/organisation/", {
    revalidate: 3600,
    tags: ["organisation"],
  });
}

// ─── Sites portuaires ─────────────────────────────────────────────────────────

export async function getPortSites(type?: string): Promise<PortSiteListItem[]> {
  return apiFetchMaybe<PortSiteListItem[]>("/sites-portuaires/", {
    params: { type },
    revalidate: 3600,
    tags: ["port-sites"],
  }).then((r) => r ?? []);
}

export async function getPortSite(slug: string): Promise<PortSitePage | null> {
  return apiFetchMaybe<PortSitePage>(`/sites-portuaires/${slug}/`, {
    revalidate: 3600,
    tags: [`port-site-${slug}`],
  });
}

export async function getFluvialCarriers(): Promise<PassengerCarrier[]> {
  return apiFetchMaybe<PassengerCarrier[]>("/trafic-fluvial/compagnies/", {
    revalidate: 300,
    tags: ["fluvial-carriers"],
  }).then((r) => r ?? []);
}

export async function portalLogin(
  username: string,
  password: string
): Promise<PortalAuthResponse> {
  return apiFetch<PortalAuthResponse>("/auth/login/", {
    method: "POST",
    body: JSON.stringify({ username, password }),
    revalidate: false,
  });
}

export async function getPortalMe(token: string): Promise<PortalUser> {
  return apiFetch<PortalUser>("/auth/me/", {
    headers: {
      Authorization: `Token ${token}`,
    },
    revalidate: false,
  });
}

export async function portalLogout(token: string): Promise<{ detail: string }> {
  return apiFetch<{ detail: string }>("/auth/logout/", {
    method: "POST",
    headers: {
      Authorization: `Token ${token}`,
    },
    body: JSON.stringify({}),
    revalidate: false,
  });
}

export async function getPortalWorkspace(
  role: "armateur" | "chargeur" | "passager",
  token: string
): Promise<PortalWorkspace> {
  return apiFetch<PortalWorkspace>(`/portail-pro/espace-${role}/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
    revalidate: false,
  });
}

export async function getEServiceCatalog(): Promise<EServiceType[]> {
  return apiFetchMaybe<EServiceType[]>("/e-services/catalogue/", {
    revalidate: 300,
    tags: ["eservices-catalog"],
  }).then((r) => r ?? []);
}

export async function createEServiceRequest(
  data: EServiceCreateInput,
  token?: string
): Promise<EServiceRequest> {
  return apiFetch<EServiceRequest>("/e-services/demandes/", {
    method: "POST",
    headers: token
      ? {
          Authorization: `Token ${token}`,
        }
      : undefined,
    body: JSON.stringify(data),
    revalidate: false,
  });
}

export async function trackEServiceRequest(
  reference: string,
  trackingCode: string,
  contact: string
): Promise<EServiceRequest> {
  return apiFetch<EServiceRequest>(`/e-services/suivi/${encodeURIComponent(reference)}/`, {
    params: {
      tracking_code: trackingCode,
      contact,
    },
    revalidate: false,
  });
}

export async function getMyEServiceRequests(
  token: string,
  page = 1
): Promise<PaginatedResponse<EServiceRequest>> {
  return apiFetchMaybe<PaginatedResponse<EServiceRequest>>("/e-services/demandes/mes/", {
    params: { page },
    headers: {
      Authorization: `Token ${token}`,
    },
    revalidate: false,
  }).then((r) => r ?? emptyPage<EServiceRequest>());
}

export async function getEServiceRequestDetail(
  requestId: number,
  token: string
): Promise<EServiceRequest> {
  return apiFetch<EServiceRequest>(`/e-services/demandes/${requestId}/`, {
    headers: {
      Authorization: `Token ${token}`,
    },
    revalidate: false,
  });
}

export async function uploadEServiceAttachment(
  requestId: number,
  file: File,
  options: {
    token?: string;
    trackingCode?: string;
    contact?: string;
  } = {}
): Promise<EServiceAttachment> {
  const formData = new FormData();
  formData.append("file", file);
  if (options.trackingCode) {
    formData.append("tracking_code", options.trackingCode);
  }
  if (options.contact) {
    formData.append("contact", options.contact);
  }

  return apiFetch<EServiceAttachment>(`/e-services/demandes/${requestId}/pieces/`, {
    method: "POST",
    headers: options.token
      ? {
          Authorization: `Token ${options.token}`,
        }
      : undefined,
    body: formData,
    revalidate: false,
  });
}

// ─── Services ────────────────────────────────────────────────────────────────

export async function getServices(category?: string): Promise<ServicePage[]> {
  return apiFetchMaybe<ServicePage[]>("/services/", {
    params: { category },
    revalidate: 3600,
    tags: ["services"],
  }).then((r) => r ?? []);
}

export async function getService(slug: string): Promise<ServicePage | null> {
  return apiFetchMaybe<ServicePage>(`/services/${slug}/`, {
    revalidate: 3600,
    tags: [`service-${slug}`],
  });
}

// ─── Barèmes ─────────────────────────────────────────────────────────────────

export async function getTariffs(): Promise<TariffPage[]> {
  return apiFetchMaybe<TariffPage[]>("/barremes/", {
    revalidate: 3600,
    tags: ["tariffs"],
  }).then((r) => r ?? []);
}

export async function getTariff(slug: string): Promise<TariffPage | null> {
  return apiFetchMaybe<TariffPage>(`/barremes/${slug}/`, {
    revalidate: 3600,
    tags: [`tariff-${slug}`],
  });
}

// ─── Textes officiels ─────────────────────────────────────────────────────────

const emptyPage = <T>(): PaginatedResponse<T> => ({ count: 0, total_pages: 0, current_page: 1, next: null, previous: null, results: [] });

export async function getOfficialTexts(params?: {
  type?: string;
  in_force?: boolean;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<OfficialTextListItem>> {
  return apiFetchMaybe<PaginatedResponse<OfficialTextListItem>>("/textes-officiels/", {
    params: params as Record<string, string | number | boolean | undefined>,
    revalidate: 3600,
    tags: ["official-texts"],
  }).then((r) => r ?? emptyPage<OfficialTextListItem>());
}

export async function getOfficialText(slug: string): Promise<OfficialTextDetail | null> {
  return apiFetchMaybe<OfficialTextDetail>(`/textes-officiels/${slug}/`, {
    revalidate: 3600,
    tags: [`official-text-${slug}`],
  });
}

// ─── Publications ─────────────────────────────────────────────────────────────

export async function getPublications(params?: {
  type?: string;
  featured?: boolean;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<PublicationListItem>> {
  return apiFetchMaybe<PaginatedResponse<PublicationListItem>>("/publications/", {
    params: params as Record<string, string | number | boolean | undefined>,
    revalidate: 300,
    tags: ["publications"],
  }).then((r) => r ?? emptyPage<PublicationListItem>());
}

export async function getPublication(slug: string): Promise<PublicationDetail | null> {
  return apiFetchMaybe<PublicationDetail>(`/publications/${slug}/`, {
    revalidate: 300,
    tags: [`publication-${slug}`],
  });
}

// ─── Actualités ───────────────────────────────────────────────────────────────

export async function getNews(params?: {
  category?: string;
  featured?: boolean;
  limit?: number;
  page?: number;
  page_size?: number;
}): Promise<PaginatedResponse<NewsListItem> | NewsListItem[]> {
  return apiFetchMaybe<PaginatedResponse<NewsListItem> | NewsListItem[]>("/actualites/", {
    params: params as Record<string, string | number | boolean | undefined>,
    revalidate: 120,
    tags: ["news"],
  }).then((r) => r ?? []);
}

export async function getNewsArticle(slug: string): Promise<NewsDetail | null> {
  return apiFetchMaybe<NewsDetail>(`/actualites/${slug}/`, {
    revalidate: 120,
    tags: [`news-${slug}`],
  });
}

export async function getNewsCategories(): Promise<NewsCategory[]> {
  return apiFetchMaybe<NewsCategory[]>("/actualites/categories/", {
    revalidate: 3600,
    tags: ["news-categories"],
  }).then((r) => r ?? []);
}

// ─── Appels d'offres ──────────────────────────────────────────────────────────

export async function getTenders(params?: {
  status?: string;
  page?: number;
}): Promise<PaginatedResponse<TenderListItem>> {
  return apiFetchMaybe<PaginatedResponse<TenderListItem>>("/appels-offres/", {
    params: params as Record<string, string | number | boolean | undefined>,
    revalidate: 120,
    tags: ["tenders"],
  }).then((r) => r ?? emptyPage<TenderListItem>());
}

export async function getTender(slug: string): Promise<TenderDetail | null> {
  return apiFetchMaybe<TenderDetail>(`/appels-offres/${slug}/`, {
    revalidate: 120,
    tags: [`tender-${slug}`],
  });
}

// ─── Centre documentaire ──────────────────────────────────────────────────────

export async function getDocumentCategories(): Promise<DocumentCategory[]> {
  return apiFetchMaybe<DocumentCategory[]>("/documents/categories/", {
    revalidate: 3600,
    tags: ["doc-categories"],
  }).then((r) => r ?? []);
}

export async function getDocuments(params?: {
  category?: string;
  type?: string;
  search?: string;
  featured?: boolean;
  page?: number;
}): Promise<PaginatedResponse<LibraryDocument>> {
  return apiFetchMaybe<PaginatedResponse<LibraryDocument>>("/documents/", {
    params: params as Record<string, string | number | boolean | undefined>,
    revalidate: 300,
    tags: ["documents"],
  }).then((r) => r ?? emptyPage<LibraryDocument>());
}

// ─── Contact ─────────────────────────────────────────────────────────────────

export async function getContactPage(): Promise<ContactPage | null> {
  return apiFetchMaybe<ContactPage>("/contact/", {
    revalidate: false,
    tags: ["contact"],
  });
}

export async function submitContactForm(
  data: ContactFormData
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/contact/submit/", {
    method: "POST",
    body: JSON.stringify(data),
    revalidate: false,
  });
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────

export async function getFAQ(): Promise<FAQPage | null> {
  return apiFetchMaybe<FAQPage>("/faq/", {
    revalidate: 3600,
    tags: ["faq"],
  });
}

// ─── Recherche ───────────────────────────────────────────────────────────────

export async function search(query: string): Promise<SearchResponse> {
  return apiFetch<SearchResponse>("/recherche/", {
    params: { q: query },
    revalidate: false,
  });
}

// ─── Partenaires ─────────────────────────────────────────────────────────────

export async function getPartners(): Promise<Partner[]> {
  return apiFetchMaybe<Partner[]>("/partners/", {
    params: { v: 2 },
    revalidate: 60,
    tags: ["partners"],
  }).then(
    (r) => r ?? []
  );
}

// ─── Suivi des bateaux ───────────────────────────────────────────────────────

export async function getVesselMovements(): Promise<VesselMovement[]> {
  return apiFetchMaybe<VesselMovement[]>("/vessel-movements/", {
    revalidate: 60,
    tags: ["vessel-movements"],
  }).then((r) => r ?? []);
}
