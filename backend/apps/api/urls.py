# =============================================================================
# PABPS — URLs de l'API v1
# =============================================================================

from django.urls import path

from . import views

app_name = "api_v1"

urlpatterns = [
    # Health check
    path("health/", views.health_check, name="health"),

    # Auth Portail Pro
    path("auth/login/", views.PortalAuthLoginView.as_view(), name="auth_login"),
    path("auth/me/", views.PortalAuthMeView.as_view(), name="auth_me"),
    path("auth/logout/", views.PortalAuthLogoutView.as_view(), name="auth_logout"),
    path("portail-pro/espace-armateur/", views.PortalArmateurWorkspaceView.as_view(), name="workspace_armateur"),
    path("portail-pro/espace-chargeur/", views.PortalChargeurWorkspaceView.as_view(), name="workspace_chargeur"),
    path("portail-pro/espace-passager/", views.PortalPassagerWorkspaceView.as_view(), name="workspace_passager"),
    path("e-services/catalogue/", views.EServiceCatalogView.as_view(), name="eservice_catalog"),
    path("e-services/demandes/", views.EServiceRequestCreateView.as_view(), name="eservice_create"),
    path("e-services/demandes/mes/", views.EServiceMyRequestsView.as_view(), name="eservice_my_requests"),
    path("e-services/suivi/<str:reference>/", views.EServiceRequestTrackingView.as_view(), name="eservice_track"),
    path("e-services/demandes/<int:request_id>/", views.EServiceRequestDetailView.as_view(), name="eservice_detail"),
    path("e-services/demandes/<int:request_id>/pieces/", views.EServiceAttachmentUploadView.as_view(), name="eservice_upload"),
    path("e-services/demandes/<int:request_id>/transition/", views.EServiceRequestTransitionView.as_view(), name="eservice_transition"),

    # Configuration globale du site
    path("config/", views.SiteConfigView.as_view(), name="site_config"),

    # Page d'accueil
    path("home/", views.HomePageView.as_view(), name="home"),

    # Smart Port / Data
    path("port-community-system/dashboard/", views.PortCommunityDashboardView.as_view(), name="pcs_dashboard"),
    path("port-data/summary/", views.PortDataSummaryView.as_view(), name="port_data_summary"),
    path("hydrologie/vigilance/", views.HydrologyVigilanceView.as_view(), name="hydrology_vigilance"),

    # Pages standard (par slug)
    path("pages/<slug:slug>/", views.StandardPageView.as_view(), name="standard_page"),
    path("index-pages/<slug:slug>/", views.IndexPageView.as_view(), name="index_page"),

    # Gouvernance & Organisation
    path("gouvernance/", views.GovernanceView.as_view(), name="gouvernance"),
    path("organisation/", views.OrganisationView.as_view(), name="organisation"),

    # Sites portuaires
    path("sites-portuaires/", views.PortSiteListView.as_view(), name="port_sites"),
    path("sites-portuaires/<slug:slug>/", views.PortSiteDetailView.as_view(), name="port_site_detail"),
    path("trafic-fluvial/compagnies/", views.FluvialCarrierListView.as_view(), name="fluvial_carriers"),
    path("partners/", views.PartnerListView.as_view(), name="partners"),
    path("vessel-movements/", views.VesselMovementListView.as_view(), name="vessel_movements"),

    # Prestations & Services
    path("services/", views.ServiceListView.as_view(), name="services"),
    path("services/<slug:slug>/", views.ServiceDetailView.as_view(), name="service_detail"),

    # Barèmes & Tarifs
    path("barremes/", views.TariffListView.as_view(), name="tariffs"),
    path("barremes/<slug:slug>/", views.TariffDetailView.as_view(), name="tariff_detail"),

    # Textes officiels
    path("textes-officiels/", views.OfficialTextListView.as_view(), name="official_texts"),
    path("textes-officiels/<slug:slug>/", views.OfficialTextDetailView.as_view(), name="official_text_detail"),

    # Publications
    path("publications/", views.PublicationListView.as_view(), name="publications"),
    path("publications/<slug:slug>/", views.PublicationDetailView.as_view(), name="publication_detail"),

    # Actualités
    path("actualites/", views.NewsListView.as_view(), name="news"),
    path("actualites/categories/", views.NewsCategoryListView.as_view(), name="news_categories"),
    path("actualites/<slug:slug>/", views.NewsDetailView.as_view(), name="news_detail"),

    # Appels d'offres
    path("appels-offres/", views.TenderListView.as_view(), name="tenders"),
    path("appels-offres/<slug:slug>/", views.TenderDetailView.as_view(), name="tender_detail"),

    # Centre documentaire
    path("documents/categories/", views.DocumentCategoryListView.as_view(), name="doc_categories"),
    path("documents/", views.LibraryDocumentListView.as_view(), name="documents"),
    path("documents/<int:doc_id>/download/", views.LibraryDocumentDownloadView.as_view(), name="doc_download"),

    # Contact
    path("contact/", views.ContactPageView.as_view(), name="contact_page"),
    path("contact/submit/", views.ContactSubmitView.as_view(), name="contact_submit"),

    # FAQ
    path("faq/", views.FAQView.as_view(), name="faq"),

    # Recherche globale
    path("recherche/", views.SearchView.as_view(), name="search"),

    # Sitemap data
    path("sitemap-data/", views.SitemapDataView.as_view(), name="sitemap_data"),
]
