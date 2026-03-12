"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  KeyRound,
  Search,
  ShieldCheck,
} from "lucide-react";
import {
  ApiError,
  createEServiceRequest,
  getEServiceCatalog,
  getMyEServiceRequests,
  getPortalMe,
  trackEServiceRequest,
  uploadEServiceAttachment,
} from "@/lib/api";
import type {
  EServiceCreateInput,
  EServiceRequest,
  EServiceStatus,
  EServiceType,
  PortalUser,
} from "@/types";
import { cn } from "@/lib/utils";

const TOKEN_KEY = "pabps_portal_token";

type FieldType = "text" | "email" | "date" | "number" | "textarea" | "select";

interface ServiceFieldConfig {
  key: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  options?: Array<{ value: string; label: string }>;
}

const SERVICE_FIELDS: Record<string, ServiceFieldConfig[]> = {
  reservation_traversee: [
    { key: "departure_port", label: "Port de départ", type: "text", required: true },
    { key: "arrival_port", label: "Port d'arrivée", type: "text", required: true },
    { key: "travel_date", label: "Date de traversée", type: "date", required: true },
    { key: "passengers_count", label: "Nombre de passagers", type: "number", required: true },
  ],
  rdv_en_ligne: [
    { key: "subject", label: "Objet du rendez-vous", type: "text", required: true },
    { key: "preferred_date", label: "Date souhaitée", type: "date", required: true },
    {
      key: "preferred_time_slot",
      label: "Créneau horaire",
      type: "select",
      required: true,
      options: [
        { value: "08:00-10:00", label: "08h00 - 10h00" },
        { value: "10:00-12:00", label: "10h00 - 12h00" },
        { value: "14:00-16:00", label: "14h00 - 16h00" },
      ],
    },
    { key: "details", label: "Précisions", type: "textarea" },
  ],
  badge_acces_port: [
    {
      key: "badge_type",
      label: "Type de badge",
      type: "select",
      required: true,
      options: [
        { value: "visiteur", label: "Visiteur" },
        { value: "temporaire", label: "Temporaire" },
        { value: "prestataire", label: "Prestataire" },
      ],
    },
    { key: "purpose", label: "Motif d'accès", type: "text", required: true },
    { key: "visit_date", label: "Date de visite", type: "date", required: true },
    { key: "vehicle_plate", label: "Immatriculation véhicule", type: "text" },
  ],
  demande_generale: [
    { key: "subject", label: "Objet", type: "text", required: true },
    { key: "message", label: "Message", type: "textarea", required: true },
  ],
  demande_accostage: [
    { key: "vessel_name", label: "Nom du navire/barge", type: "text", required: true },
    { key: "eta", label: "Date ETA", type: "date", required: true },
    { key: "berth_requested", label: "Quai demandé", type: "text", required: true },
    { key: "cargo_overview", label: "Résumé cargaison", type: "textarea" },
  ],
  manifeste_electronique: [
    { key: "vessel_name", label: "Nom du navire/barge", type: "text", required: true },
    { key: "manifest_reference", label: "Référence manifeste", type: "text", required: true },
    { key: "cargo_type", label: "Type de cargaison", type: "text", required: true },
    { key: "notes", label: "Observations", type: "textarea" },
  ],
  declaration_marchandise: [
    { key: "declaration_reference", label: "Référence déclaration", type: "text", required: true },
    { key: "cargo_description", label: "Description marchandise", type: "textarea", required: true },
    { key: "tonnage", label: "Tonnage", type: "number", required: true },
    { key: "destination", label: "Destination", type: "text" },
  ],
  suivi_sortie_marchandise: [
    { key: "dossier_reference", label: "Référence dossier", type: "text", required: true },
    { key: "destination", label: "Destination", type: "text", required: true },
    { key: "pickup_date", label: "Date de sortie souhaitée", type: "date", required: true },
    { key: "notes", label: "Informations complémentaires", type: "textarea" },
  ],
};

const STATUS_LABELS: Record<EServiceStatus, string> = {
  soumise: "Soumise",
  en_instruction: "En instruction",
  en_attente_usager: "En attente usager",
  approuvee: "Approuvée",
  rejetee: "Rejetée",
  cloturee: "Clôturée",
  annulee: "Annulée",
};

function statusClass(status: EServiceStatus): string {
  if (status === "approuvee" || status === "cloturee") {
    return "bg-emerald-100 text-emerald-800 border-emerald-200";
  }
  if (status === "rejetee" || status === "annulee") {
    return "bg-rose-100 text-rose-800 border-rose-200";
  }
  if (status === "en_instruction") {
    return "bg-cyan-100 text-cyan-800 border-cyan-200";
  }
  return "bg-amber-100 text-amber-800 border-amber-200";
}

function readApiError(error: unknown): string {
  if (error instanceof ApiError) {
    const detail = error.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length > 0) return String(detail[0]);
    return `Erreur API (${error.status}).`;
  }
  if (error instanceof Error) return error.message;
  return "Une erreur est survenue.";
}

export default function EServicesHub() {
  const searchParams = useSearchParams();
  const [catalog, setCatalog] = useState<EServiceType[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [token, setToken] = useState("");
  const [user, setUser] = useState<PortalUser | null>(null);
  const [myRequests, setMyRequests] = useState<EServiceRequest[]>([]);
  const [myRequestsLoading, setMyRequestsLoading] = useState(false);

  const [selectedCode, setSelectedCode] = useState("");
  const [requesterFullName, setRequesterFullName] = useState("");
  const [requesterEmail, setRequesterEmail] = useState("");
  const [requesterPhone, setRequesterPhone] = useState("");
  const [requesterOrganization, setRequesterOrganization] = useState("");
  const [payload, setPayload] = useState<Record<string, string>>({});
  const [consentGiven, setConsentGiven] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const [submitLoading, setSubmitLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<EServiceRequest | null>(null);

  const [trackReference, setTrackReference] = useState("");
  const [trackCode, setTrackCode] = useState("");
  const [trackContact, setTrackContact] = useState("");
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackResult, setTrackResult] = useState<EServiceRequest | null>(null);

  const selectedService = useMemo(
    () => catalog.find((service) => service.code === selectedCode) ?? null,
    [catalog, selectedCode]
  );
  const selectedFields = useMemo<ServiceFieldConfig[]>(
    () =>
      SERVICE_FIELDS[selectedCode] ?? [
        { key: "subject", label: "Objet", type: "text", required: true } as ServiceFieldConfig,
        { key: "message", label: "Message", type: "textarea", required: true } as ServiceFieldConfig,
      ],
    [selectedCode]
  );

  useEffect(() => {
    async function bootstrap() {
      setCatalogLoading(true);
      try {
        const services = await getEServiceCatalog();
        setCatalog(services);
        if (services.length > 0) {
          setSelectedCode(services[0]?.code ?? "");
        }
      } catch (error) {
        setCatalogError(readApiError(error));
      } finally {
        setCatalogLoading(false);
      }

      const localToken = window.localStorage.getItem(TOKEN_KEY) || "";
      if (!localToken) return;

      try {
        const me = await getPortalMe(localToken);
        setToken(localToken);
        setUser(me);
      } catch {
        window.localStorage.removeItem(TOKEN_KEY);
      }
    }

    bootstrap();
  }, []);

  useEffect(() => {
    const serviceCode = searchParams.get("service");
    if (!serviceCode) return;
    const exists = catalog.some((service) => service.code === serviceCode);
    if (exists) {
      setSelectedCode(serviceCode);
    }
  }, [searchParams, catalog]);

  useEffect(() => {
    async function loadMyRequests() {
      if (!token) return;
      setMyRequestsLoading(true);
      try {
        const response = await getMyEServiceRequests(token);
        setMyRequests(response.results);
      } catch {
        setMyRequests([]);
      } finally {
        setMyRequestsLoading(false);
      }
    }

    loadMyRequests();
  }, [token]);

  useEffect(() => {
    if (!user) return;
    const fullName = `${user.first_name} ${user.last_name}`.trim() || user.username;
    if (!requesterFullName) setRequesterFullName(fullName);
    if (!requesterEmail) setRequesterEmail(user.email || "");
  }, [user, requesterFullName, requesterEmail]);

  useEffect(() => {
    setPayload({});
    setSelectedFiles([]);
    setSubmitError(null);
    setSubmitResult(null);
  }, [selectedCode]);

  async function handleCreateRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedService) return;

    if (selectedService.access_mode === "pro" && !token) {
      setSubmitError("Ce service nécessite une connexion Portail Pro.");
      return;
    }

    setSubmitLoading(true);
    setSubmitError(null);
    setSubmitResult(null);

    try {
      const data: EServiceCreateInput = {
        service_code: selectedService.code,
        requester_full_name: requesterFullName.trim() || undefined,
        requester_email: requesterEmail.trim() || undefined,
        requester_phone: requesterPhone.trim() || undefined,
        requester_organization: requesterOrganization.trim() || undefined,
        payload,
        consent_given: consentGiven,
      };

      const created = await createEServiceRequest(data, token || undefined);

      if (selectedFiles.length > 0) {
        const contact = requesterEmail.trim() || created.requester_email;
        for (const file of selectedFiles) {
          await uploadEServiceAttachment(created.id, file, {
            token: token || undefined,
            trackingCode: created.tracking_code,
            contact,
          });
        }
      }

      setSubmitResult(created);
      if (token) {
        const response = await getMyEServiceRequests(token);
        setMyRequests(response.results);
      }
    } catch (error) {
      setSubmitError(readApiError(error));
    } finally {
      setSubmitLoading(false);
    }
  }

  async function handleTrack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTrackLoading(true);
    setTrackError(null);
    setTrackResult(null);

    try {
      const tracked = await trackEServiceRequest(
        trackReference.trim(),
        trackCode.trim(),
        trackContact.trim()
      );
      setTrackResult(tracked);
    } catch (error) {
      setTrackError(readApiError(error));
    } finally {
      setTrackLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="card-institutional p-6 md:p-8 border border-cyan-100">
        <div className="flex items-start gap-3 mb-6">
          <ShieldCheck className="w-5 h-5 text-cyan-700 mt-0.5" />
          <div>
            <h2 className="text-2xl font-extrabold text-pabps-navy-800">
              Guichet unique des demandes en ligne
            </h2>
            <p className="text-sm text-pabps-gray-600">
              Réservation, rendez-vous, badge d&apos;accès portuaire et services métiers armateur/chargeur.
            </p>
          </div>
        </div>

        {catalogLoading && <p className="text-sm text-pabps-gray-600">Chargement des services...</p>}
        {catalogError && (
          <p className="text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {catalogError}
          </p>
        )}

        {!catalogLoading && catalog.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {catalog.map((service) => (
              <button
                key={service.code}
                type="button"
                onClick={() => setSelectedCode(service.code)}
                className={cn(
                  "text-left rounded-xl border p-4 transition-colors",
                  selectedCode === service.code
                    ? "border-cyan-500 bg-cyan-50"
                    : "border-pabps-gray-200 hover:border-cyan-300"
                )}
              >
                <p className="font-semibold text-pabps-navy-800">{service.title}</p>
                <p className="text-xs text-pabps-gray-600 mt-1 line-clamp-2">{service.description}</p>
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[11px] uppercase tracking-wide font-semibold text-cyan-800 bg-cyan-100 border border-cyan-200 rounded-full px-2 py-1">
                    {service.access_mode}
                  </span>
                  <span className="text-[11px] text-pabps-gray-500">SLA {service.sla_hours}h</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {selectedService && (
        <section className="card-institutional p-6 md:p-8 border border-pabps-gray-200">
          <h3 className="text-xl font-bold text-pabps-navy-800 mb-1">{selectedService.title}</h3>
          <p className="text-sm text-pabps-gray-600 mb-5">{selectedService.description}</p>

          {selectedService.access_mode === "pro" && !token && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Ce service est réservé aux profils Portail Pro.{" "}
              <Link href="/connexion" className="font-semibold underline">
                Se connecter
              </Link>
              .
            </div>
          )}

          <form onSubmit={handleCreateRequest} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Nom complet</label>
                <input
                  className="form-input"
                  value={requesterFullName}
                  onChange={(e) => setRequesterFullName(e.target.value)}
                  placeholder="Votre nom complet"
                />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-input"
                  value={requesterEmail}
                  onChange={(e) => setRequesterEmail(e.target.value)}
                  placeholder="email@exemple.cg"
                />
              </div>
              <div>
                <label className="form-label">Téléphone</label>
                <input
                  className="form-input"
                  value={requesterPhone}
                  onChange={(e) => setRequesterPhone(e.target.value)}
                  placeholder="+242 ..."
                />
              </div>
              <div>
                <label className="form-label">Organisation</label>
                <input
                  className="form-input"
                  value={requesterOrganization}
                  onChange={(e) => setRequesterOrganization(e.target.value)}
                  placeholder="Entreprise / institution"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedFields.map((field) => (
                <div
                  key={field.key}
                  className={cn(field.type === "textarea" ? "md:col-span-2" : "")}
                >
                  <label className="form-label">
                    {field.label}
                    {field.required ? " *" : ""}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      className="form-input resize-y min-h-28"
                      value={payload[field.key] || ""}
                      onChange={(e) =>
                        setPayload((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder || ""}
                      required={field.required}
                    />
                  ) : field.type === "select" ? (
                    <select
                      className="form-input"
                      value={payload[field.key] || ""}
                      onChange={(e) =>
                        setPayload((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      required={field.required}
                    >
                      <option value="">-- Sélectionner --</option>
                      {(field.options || []).map((option: { value: string; label: string }) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={field.type}
                      className="form-input"
                      value={payload[field.key] || ""}
                      onChange={(e) =>
                        setPayload((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.placeholder || ""}
                      required={field.required}
                    />
                  )}
                </div>
              ))}
            </div>

            <div>
              <label className="form-label">Pièces jointes (optionnel)</label>
              <input
                type="file"
                multiple
                className="form-input"
                onChange={(e) => setSelectedFiles(Array.from(e.target.files || []))}
              />
              <p className="text-xs text-pabps-gray-500 mt-1">PDF, images ou documents bureautiques. Max 10 Mo par fichier.</p>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-pabps-gray-200 bg-pabps-gray-50 p-3">
              <input
                type="checkbox"
                className="mt-1"
                checked={consentGiven}
                onChange={(e) => setConsentGiven(e.target.checked)}
                required
              />
              <span className="text-sm text-pabps-gray-700">
                J&apos;autorise le PABPS à traiter ces données pour instruire ma demande.
              </span>
            </label>

            {submitError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                <AlertTriangle className="w-4 h-4 inline-block mr-1" />
                {submitError}
              </div>
            )}

            {submitResult && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                <CheckCircle2 className="w-4 h-4 inline-block mr-1" />
                Dossier créé: <strong>{submitResult.reference}</strong> | Code de suivi:{" "}
                <strong>{submitResult.tracking_code}</strong>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary"
              disabled={submitLoading || (selectedService.access_mode === "pro" && !token)}
            >
              <FileUp className="w-4 h-4" />
              {submitLoading ? "Envoi en cours..." : "Soumettre la demande"}
            </button>
          </form>
        </section>
      )}

      <section id="suivi-demande" className="card-institutional p-6 md:p-8 border border-pabps-gray-200 scroll-mt-24">
        <div className="flex items-start gap-3 mb-4">
          <Search className="w-5 h-5 text-cyan-700 mt-0.5" />
          <div>
            <h3 className="text-xl font-bold text-pabps-navy-800">Suivre une demande</h3>
            <p className="text-sm text-pabps-gray-600">
              Pour les demandes publiques: utilisez la référence dossier + code de suivi + email/téléphone.
            </p>
          </div>
        </div>

        <form onSubmit={handleTrack} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            className="form-input"
            placeholder="Référence (PABPS-...)"
            value={trackReference}
            onChange={(e) => setTrackReference(e.target.value)}
            required
          />
          <input
            className="form-input"
            placeholder="Code de suivi"
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value)}
            required
          />
          <input
            className="form-input"
            placeholder="Email ou téléphone"
            value={trackContact}
            onChange={(e) => setTrackContact(e.target.value)}
            required
          />
          <button type="submit" className="btn-secondary" disabled={trackLoading}>
            {trackLoading ? "Recherche..." : "Consulter"}
          </button>
        </form>

        {trackError && (
          <p className="mt-4 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
            {trackError}
          </p>
        )}

        {trackResult && (
          <div className="mt-4 rounded-xl border border-cyan-200 bg-cyan-50 p-4">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-semibold text-pabps-navy-800">{trackResult.reference}</span>
              <span className={cn("text-xs font-semibold border rounded-full px-2 py-1", statusClass(trackResult.status))}>
                {STATUS_LABELS[trackResult.status]}
              </span>
            </div>
            <p className="text-sm text-pabps-gray-700">{trackResult.service_title}</p>
            {trackResult.status_events && trackResult.status_events.length > 0 && (
              <ul className="mt-3 space-y-2 text-sm text-pabps-gray-700">
                {trackResult.status_events.slice(0, 3).map((event) => (
                  <li key={`${event.changed_at}-${event.to_status}`} className="border-l-2 border-cyan-300 pl-3">
                    <p className="font-medium">{STATUS_LABELS[event.to_status]}</p>
                    {event.comment && <p className="text-pabps-gray-600">{event.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      <section className="card-institutional p-6 md:p-8 border border-pabps-gray-200">
        <h3 className="text-xl font-bold text-pabps-navy-800 mb-2">Mes demandes (Portail Pro)</h3>
        {!token && (
          <p className="text-sm text-pabps-gray-600">
            <KeyRound className="w-4 h-4 inline-block mr-1" />
            Connectez-vous via <Link className="underline font-semibold" href="/connexion">Portail Pro</Link> pour consulter vos dossiers.
          </p>
        )}
        {token && (
          <>
            <p className="text-sm text-pabps-gray-600 mb-4">
              Connecté en tant que <strong>{user?.username || "utilisateur"}</strong>.
            </p>
            {myRequestsLoading && <p className="text-sm text-pabps-gray-600">Chargement...</p>}
            {!myRequestsLoading && myRequests.length === 0 && (
              <p className="text-sm text-pabps-gray-600">Aucune demande soumise pour le moment.</p>
            )}
            {!myRequestsLoading && myRequests.length > 0 && (
              <div className="space-y-3">
                {myRequests.map((item) => (
                  <article key={item.id} className="rounded-xl border border-pabps-gray-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-pabps-navy-800">{item.reference}</p>
                        <p className="text-sm text-pabps-gray-600">{item.service_title}</p>
                      </div>
                      <span className={cn("text-xs font-semibold border rounded-full px-2 py-1", statusClass(item.status))}>
                        {STATUS_LABELS[item.status]}
                      </span>
                    </div>
                    <p className="text-xs text-pabps-gray-500 mt-2">
                      Soumise le {new Date(item.submitted_at).toLocaleString("fr-FR")}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
