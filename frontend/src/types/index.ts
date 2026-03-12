// =============================================================================
// PABPS — TypeScript Types
// Miroir des réponses de l'API backend
// =============================================================================

// ─── Utilitaires ─────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  count: number;
  total_pages: number;
  next: string | null;
  previous: string | null;
  current_page: number;
  results: T[];
}

export interface ApiError {
  detail?: string;
  [field: string]: string | string[] | undefined;
}

// ─── Images ──────────────────────────────────────────────────────────────────

export interface WagtailImage {
  id: number;
  title: string;
  alt: string;
  width: number;
  height: number;
  thumbnail?: string | null;
  medium?: string | null;
  large?: string | null;
  card?: string | null;
  desktop?: string | null;
  tablet?: string | null;
  mobile?: string | null;
  url?: string | null;
}

// ─── Documents ───────────────────────────────────────────────────────────────

export interface WagtailDocument {
  id: number;
  title: string;
  url: string;
  filename: string;
}

// ─── StreamField blocks ───────────────────────────────────────────────────────

export interface StreamBlock<T = unknown> {
  type: string;
  id: string;
  value: T;
}

export type ParagraphBlock = StreamBlock<string>;
export type RawHtmlBlock = StreamBlock<string>;
export type ImageBlock = StreamBlock<{ image: WagtailImage | null; caption: string; alt: string }>;
export type HighlightBlock = StreamBlock<{ style: "info" | "warning" | "success" | "neutral"; title: string; content: string }>;
export type CTABlock = StreamBlock<{ text: string; url: string; style: "primary" | "secondary" | "gold" }>;
export type KeyFigureBlock = StreamBlock<{ value: string; unit: string; label: string; icon: string }>;
export type DocumentBlock = StreamBlock<WagtailDocument | null>;
export type TableBlock = StreamBlock<{ data: string[][]; first_row_is_table_header: boolean; first_col_is_header: boolean }>;
export type TariffTableBlock = StreamBlock<{ title: string; description: string; table: TableBlock["value"]; notes: string }>;
export type PersonBlock = StreamBlock<{ name: string; title: string; photo: WagtailImage | null; bio: string; email: string }>;
export type DepartmentBlock = StreamBlock<{ name: string; director: string; description: string; sub_units: string[] }>;
export type ServiceFeatureBlock = StreamBlock<{ icon: string; title: string; description: string }>;
export type FAQBlock = StreamBlock<{ question: string; answer: string }>;
export type FigureBlock = StreamBlock<{ value: string; unit: string; label: string; icon: string }>;
export type HomeProjectBlock = StreamBlock<{
  title: string;
  summary: string;
  timeline: string;
  image: WagtailImage | null;
  eco_note: string;
  status: "en_cours" | "planifie" | "livre";
  url: string;
}>;

export type AnyStreamBlock =
  | ParagraphBlock
  | RawHtmlBlock
  | ImageBlock
  | HighlightBlock
  | CTABlock
  | KeyFigureBlock
  | DocumentBlock
  | TableBlock
  | TariffTableBlock
  | PersonBlock
  | DepartmentBlock
  | ServiceFeatureBlock
  | FAQBlock
  | FigureBlock
  | HomeProjectBlock;

// ─── Page de base ────────────────────────────────────────────────────────────

export interface BasePage {
  id: number;
  title: string;
  slug: string;
  url: string;
  seo_title: string;
  search_description: string;
  first_published_at: string | null;
  last_published_at: string | null;
}

export interface StatsSummaryItem {
  key: string;
  label: string;
  value: string;
  unit: string;
  source_type: "computed" | "manual";
  reference_date: string | null;
  updated_at: string | null;
  source_note: string;
}

export interface StatsSummary {
  computed_stats: StatsSummaryItem[];
  manual_stats: StatsSummaryItem[];
  display_stats: StatsSummaryItem[];
  updated_at: string | null;
}

export interface IndexPage extends BasePage {
  intro: string;
  cover_image: WagtailImage | null;
  body: AnyStreamBlock[];
  stats_summary?: StatsSummary | null;
}

// ─── Site Settings ───────────────────────────────────────────────────────────

export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  contact_email: string;
  contact_phone: string;
  contact_whatsapp: string;
  contact_page_url: string;
  contact_address: string;
  contact_po_box: string;
  social_facebook: string;
  social_linkedin: string;
  social_twitter: string;
  social_youtube: string;
  footer_legal_text: string;
  footer_cta_title: string;
  footer_cta_text: string;
  footer_cta_button_label: string;
  header_search_enabled: boolean;
  header_search_button_label: string;
  header_search_placeholder: string;
  header_search_submit_label: string;
  header_language_label: string;
  header_language_url: string;
  eco_badge_text: string;
  eco_commitment_text: string;
  logo: WagtailImage | null;
  eco_badge_logo: WagtailImage | null;
}

// ─── Navigation ──────────────────────────────────────────────────────────────

export interface NavigationAction {
  label: string;
  url: string;
}

export interface NavigationQuickLink {
  title: string;
  description: string;
  icon: string;
  is_highlighted: boolean;
  url: string;
}

export interface NavigationWidget {
  widget_type: string;
  title: string;
  value: string;
  unit: string;
  status: string;
  source_key: string;
  url: string;
}

export interface NavigationPromoCard {
  title: string;
  description: string;
  image: WagtailImage | null;
  cta: NavigationAction | null;
}

export interface NavigationItem {
  title: string;
  url: string;
  open_in_new_tab: boolean;
  is_highlighted: boolean;
  icon: string;
  description: string;
  audience: string;
  layout_type: "simple" | "mega";
  summary: string;
  cta_primary: NavigationAction | null;
  cta_secondary: NavigationAction | null;
  promo_card: NavigationPromoCard | null;
  quick_links: NavigationQuickLink[];
  data_widgets: NavigationWidget[];
  children?: NavigationItem[];
}

export interface NavigationMenu {
  slug: string;
  title: string;
  items: NavigationItem[];
}

export interface FooterNavigationMenus {
  column_1: NavigationMenu;
  column_2: NavigationMenu;
  column_3: NavigationMenu;
  legal: NavigationMenu;
}

export interface SiteBanner {
  message: string;
  type: "info" | "warning" | "success";
  link_url: string;
  link_label: string;
}

export interface SiteConfig {
  settings: SiteSettings;
  navigation: NavigationMenu;
  utility_navigation: NavigationMenu;
  footer_navigation: FooterNavigationMenus;
  banner: SiteBanner | null;
}

// ─── Smart Port / Data APIs ─────────────────────────────────────────────────

export interface PcsKpi {
  label: string;
  value: string;
}

export interface PcsRoleData {
  label: string;
  kpis: PcsKpi[];
  workflow: string[];
}

export interface PCSDashboard {
  generated_at: string;
  data_source?: string;
  is_live?: boolean;
  roles: {
    armateur: PcsRoleData;
    chargeur: PcsRoleData;
    passager: PcsRoleData;
  };
}

export interface PortDataSeriesPoint {
  year: string;
  bois: number;
  hydrocarbures: number;
  vivriers: number;
}

export interface PortDataSummary {
  generated_at: string;
  data_source?: string;
  is_live?: boolean;
  series: PortDataSeriesPoint[];
  meta: {
    unit: string;
    source: string;
  };
}

export type HydrologyStatus = "alerte_etiage" | "vigilance" | "normal";

export interface HydrologyStation {
  station: string;
  level: number;
  threshold: number;
  status: HydrologyStatus;
}

export interface HydrologyVigilance {
  generated_at: string;
  data_source?: string;
  is_live?: boolean;
  stations: HydrologyStation[];
  priority_dragage: string[];
}

// ─── HomePage ────────────────────────────────────────────────────────────────

export interface HomePage extends BasePage {
  hero_title: string;
  hero_subtitle: string;
  hero_image: WagtailImage | null;
  hero_cta_primary_text: string;
  hero_cta_primary_url: string;
  hero_cta_secondary_text: string;
  hero_cta_secondary_url: string;
  key_figures: FigureBlock[];
  projects: HomeProjectBlock[];
  intro_title: string;
  intro_text: string;
  impact_title: string;
  impact_text: string;
  impact_cta_text: string;
  impact_cta_url: string;
  manifesto_title: string;
  manifesto_body: string;
  manifesto_image: WagtailImage | null;
  body: AnyStreamBlock[];
}

// ─── StandardPage ────────────────────────────────────────────────────────────

export interface StandardPage extends BasePage {
  intro: string;
  cover_image: WagtailImage | null;
  body: AnyStreamBlock[];
}

// ─── GovernancePage ──────────────────────────────────────────────────────────

export interface GovernancePage extends BasePage {
  intro: string;
  cover_image: WagtailImage | null;
  governance_members: PersonBlock[];
  body: AnyStreamBlock[];
}

// ─── OrganisationPage ────────────────────────────────────────────────────────

export interface OrganisationPage extends BasePage {
  intro: string;
  organisation_chart_description: string;
  departments: DepartmentBlock[];
  body: AnyStreamBlock[];
}

// ─── PortSitePage ────────────────────────────────────────────────────────────

export type PortType = "fluvial" | "secondaire" | "terminal";

export interface PortSiteListItem extends BasePage {
  port_type: PortType;
  location: string;
  region: string;
  coordinates_lat: number | null;
  coordinates_lng: number | null;
  cover_image: WagtailImage | null;
  intro_excerpt: string;
}

export interface PortSitePage extends BasePage {
  port_type: PortType;
  location: string;
  region: string;
  coordinates_lat: number | null;
  coordinates_lng: number | null;
  intro: string;
  cover_image: WagtailImage | null;
  services_offered: ServiceFeatureBlock[];
  body: AnyStreamBlock[];
  contact_name: string;
  contact_phone: string;
  contact_email: string;
}

export type PassengerServiceType = "traversee" | "interieur" | "mixte";
export type DataFreshnessStatus = "fresh" | "watch" | "stale";
export type CarrierValidityStatus = "valide" | "a_renouveler" | "expire" | "a_venir";
export type UpdateChannel = "cms" | "operations" | "operator" | "ops_desk" | "radio";
export type DataConfidence = "confirmee" | "verifiee" | "indicative";

export interface PassengerCarrier {
  id: number;
  name: string;
  service_type: PassengerServiceType;
  route: string;
  license_reference: string;
  contact_phone: string;
  contact_email: string;
  emergency_phone: string;
  operating_days: string;
  service_area: string;
  validity_start: string | null;
  validity_end: string | null;
  last_verified_at: string | null;
  update_channel: UpdateChannel;
  update_channel_label: string;
  data_confidence: DataConfidence;
  data_confidence_label: string;
  validity_status: CarrierValidityStatus;
  freshness_status: DataFreshnessStatus;
  safety_note: string;
  updated_at: string;
}

export type PortalRole = "admin" | "armateur" | "chargeur" | "passager";

export interface PortalUser {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  is_staff: boolean;
  is_superuser: boolean;
  role: PortalRole;
  role_label: string;
  organization: string;
  allowed_spaces: Array<"armateur" | "chargeur" | "passager">;
}

export interface PortalAuthResponse {
  token: string;
  user: PortalUser;
}

export interface PortalWorkspace {
  role: "armateur" | "chargeur" | "passager";
  title: string;
  modules: string[];
}

export type EServiceAccessMode = "public" | "pro" | "mixte";

export type EServiceStatus =
  | "soumise"
  | "en_instruction"
  | "en_attente_usager"
  | "approuvee"
  | "rejetee"
  | "cloturee"
  | "annulee";

export interface EServiceType {
  id: number;
  code: string;
  title: string;
  description: string;
  access_mode: EServiceAccessMode;
  allowed_roles: string[];
  sla_hours: number;
  required_documents: string[];
  is_active: boolean;
}

export interface EServiceStatusEvent {
  from_status: EServiceStatus | "";
  to_status: EServiceStatus;
  comment: string;
  is_public: boolean;
  changed_at: string;
}

export interface EServiceAttachment {
  id: number;
  original_name: string;
  content_type: string;
  size: number;
  file_url: string;
  uploaded_at: string;
}

export interface EServiceRequest {
  id: number;
  reference: string;
  tracking_code: string;
  service_code: string;
  service_title: string;
  status: EServiceStatus;
  source_channel: "public" | "pro";
  requester_full_name: string;
  requester_email: string;
  submitted_at: string;
  due_at: string | null;
  updated_at: string;
  payload?: Record<string, unknown>;
  attachments?: EServiceAttachment[];
  status_events?: EServiceStatusEvent[];
}

export interface EServiceCreateInput {
  service_code: string;
  requester_full_name?: string;
  requester_email?: string;
  requester_phone?: string;
  requester_organization?: string;
  payload?: Record<string, unknown>;
  consent_given: boolean;
}

// ─── ServicePage ─────────────────────────────────────────────────────────────

export type ServiceCategory =
  | "manutention"
  | "remorquage"
  | "entreposage"
  | "transit"
  | "securite"
  | "logistique"
  | "autre";

export interface ServicePage extends BasePage {
  category: ServiceCategory;
  intro: string;
  cover_image: WagtailImage | null;
  features: ServiceFeatureBlock[];
  body: AnyStreamBlock[];
  tariff_slug: string | null;
}

// ─── TariffPage ──────────────────────────────────────────────────────────────

export interface TariffPage extends BasePage {
  effective_date: string;
  intro: string;
  tariff_tables: TariffTableBlock[];
  pdf_document: WagtailDocument | null;
  body: AnyStreamBlock[];
}

// ─── OfficialTextPage ────────────────────────────────────────────────────────

export type TextType = "loi" | "decret" | "arrete" | "circulaire" | "note" | "convention" | "autre";

export interface OfficialTextListItem extends BasePage {
  reference_number: string;
  text_type: TextType;
  publication_date: string;
  issuing_authority: string;
  intro_excerpt: string;
  is_in_force: boolean;
  has_document: boolean;
}

export interface OfficialTextDetail extends OfficialTextListItem {
  intro: string;
  body: AnyStreamBlock[];
  document: WagtailDocument | null;
}

// ─── PublicationPage ─────────────────────────────────────────────────────────

export type PubType =
  | "rapport_annuel"
  | "rapport_activite"
  | "etude"
  | "statistiques"
  | "bulletin"
  | "appel_offre"
  | "autre";

export interface PublicationListItem extends BasePage {
  pub_type: PubType;
  publication_date: string;
  issuing_direction: string;
  intro_excerpt: string;
  cover_image: WagtailImage | null;
  has_document: boolean;
  is_featured: boolean;
  tags: string[];
}

export interface PublicationDetail extends PublicationListItem {
  intro: string;
  body: AnyStreamBlock[];
  document: WagtailDocument | null;
}

// ─── NewsCategory ─────────────────────────────────────────────────────────────

export interface NewsCategory {
  id: number;
  name: string;
  slug: string;
  color: string;
}

// ─── NewsPage ────────────────────────────────────────────────────────────────

export interface NewsListItem extends BasePage {
  news_date: string;
  category: NewsCategory | null;
  author: string;
  intro_excerpt: string;
  cover_image: WagtailImage | null;
  is_featured: boolean;
  tags: string[];
}

export interface NewsDetail extends NewsListItem {
  intro: string;
  body: AnyStreamBlock[];
}

// ─── TenderPage ──────────────────────────────────────────────────────────────

export type TenderStatus = "ouvert" | "clos" | "attribue" | "annule";

export interface TenderListItem extends BasePage {
  reference: string;
  tender_date: string;
  deadline: string;
  status: TenderStatus;
  category: string;
  estimated_value: number | null;
  intro_excerpt: string;
}

export interface TenderDetail extends TenderListItem {
  intro: string;
  body: AnyStreamBlock[];
  documents: DocumentBlock[];
}

// ─── Document Library ────────────────────────────────────────────────────────

export interface DocumentCategory {
  id: number;
  name: string;
  slug: string;
  icon: string;
}

export interface LibraryDocument {
  id: number;
  title: string;
  description: string;
  reference: string;
  category: DocumentCategory;
  doc_type: "pdf" | "doc" | "xls" | "ppt" | "autre";
  tags: string;
  publication_date: string;
  issuing_direction: string;
  is_featured: boolean;
  download_count: number;
  file_url: string | null;
}

// ─── Contact ─────────────────────────────────────────────────────────────────

export interface ContactPage extends BasePage {
  intro: string;
  address: string;
  phone: string;
  fax: string;
  email: string;
  map_embed_url: string;
  office_hours: string;
  body: AnyStreamBlock[];
}

export interface ContactFormData {
  full_name: string;
  email: string;
  phone?: string;
  organization?: string;
  subject_type: string;
  port_concerne?: string;
  subject: string;
  message: string;
  consent_given: boolean;
}

// ─── FAQ ─────────────────────────────────────────────────────────────────────

export interface FAQPage extends BasePage {
  intro: string;
  faqs: FAQBlock[];
}

// ─── Recherche ───────────────────────────────────────────────────────────────

export interface SearchResult {
  id: number;
  title: string;
  url: string;
  type: string;
  excerpt: string;
}

export interface SearchResponse {
  query: string;
  count: number;
  results: SearchResult[];
}

// ─── Partenaires ─────────────────────────────────────────────────────────────

export interface Partner {
  id: number;
  name: string;
  logo_url: string | null;
  website_url: string;
  category: "institution" | "financier" | "technique" | "commercial";
}

// ─── Suivi des bateaux ───────────────────────────────────────────────────────

export type VesselBoardView = "departure" | "arrival";
export type VesselServiceMode = "passagers" | "fret" | "mixte";
export type VesselCommercialStatus =
  | ""
  | "prevu"
  | "embarquement_ouvert"
  | "embarquement_en_cours"
  | "embarquement_clos"
  | "retarde"
  | "annule";
export type VesselStatus =
  | "programme"
  | "a_quai"
  | "pret_depart"
  | "demarre"
  | "en_route"
  | "arrive"
  | "termine";
export type VesselAlertLevel = "normal" | "attention" | "urgent";

export interface VesselMovement {
  id: number;
  vessel_name: string;
  route: string;
  board_view: VesselBoardView;
  board_view_label: string;
  service_mode: VesselServiceMode;
  service_mode_label: string;
  departure_port: string;
  arrival_port: string;
  scheduled_departure: string | null;
  estimated_departure: string | null;
  actual_departure: string | null;
  scheduled_arrival: string | null;
  estimated_arrival: string | null;
  actual_arrival: string | null;
  commercial_status: VesselCommercialStatus;
  commercial_status_label: string;
  status: VesselStatus;
  status_label: string;
  cargo_notes: string;
  status_note: string;
  operator: string;
  last_reported_at: string | null;
  update_channel: UpdateChannel;
  update_channel_label: string;
  data_confidence: DataConfidence;
  data_confidence_label: string;
  alert_level: VesselAlertLevel;
  alert_level_label: string;
  freshness_status: DataFreshnessStatus;
  updated_at: string;
}
