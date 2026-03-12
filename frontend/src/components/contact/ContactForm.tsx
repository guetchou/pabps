"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send, CheckCircle, AlertCircle } from "lucide-react";
import { submitContactForm } from "@/lib/api";
import { cn } from "@/lib/utils";

const contactSchema = z.object({
  full_name: z.string().min(2, "Le nom doit comporter au moins 2 caractères."),
  email: z.string().email("Adresse email invalide."),
  phone: z.string().optional(),
  organization: z.string().optional(),
  subject_type: z.string().min(1, "Veuillez sélectionner un type de demande."),
  port_concerne: z.string().optional(),
  subject: z.string().min(5, "L'objet doit comporter au moins 5 caractères."),
  message: z.string().min(20, "Le message doit comporter au moins 20 caractères."),
  consent_given: z.literal(true, {
    errorMap: () => ({ message: "Vous devez accepter le traitement de vos données." }),
  }),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const SUBJECT_TYPES = [
  { value: "information", label: "Demande d'information générale" },
  { value: "service", label: "Renseignements sur les services" },
  { value: "document", label: "Demande de document" },
  { value: "plainte", label: "Réclamation" },
  { value: "partenariat", label: "Proposition de partenariat" },
  { value: "presse", label: "Contact presse" },
  { value: "autre", label: "Autre" },
];

const PORT_OPTIONS = [
  { value: "brazzaville-port-public", label: "Brazzaville — Port Public" },
  { value: "brazzaville-beach", label: "Brazzaville — Beach" },
  { value: "brazzaville-yoro", label: "Brazzaville — Yoro" },
  { value: "oyo", label: "Port secondaire — Oyo" },
  { value: "mossaka", label: "Port secondaire — Mossaka" },
  { value: "ouesso", label: "Port secondaire — Ouesso" },
  { value: "impfondo", label: "Port secondaire — Impfondo" },
  { value: "autre", label: "Autre site / Non précisé" },
];

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormValues) => {
    setStatus("loading");
    setErrorMessage("");
    try {
      await submitContactForm(data);
      setStatus("success");
      reset();
    } catch (err: unknown) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "Une erreur est survenue. Veuillez réessayer."
      );
    }
  };

  if (status === "success") {
    return (
      <div className="card-institutional p-10 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-pabps-navy-800 mb-2">Message envoyé !</h2>
        <p className="text-pabps-gray-600 mb-6">
          Votre message a bien été reçu. Notre équipe vous répondra dans les meilleurs délais.
        </p>
        <button onClick={() => setStatus("idle")} className="btn-secondary">
          Envoyer un autre message
        </button>
      </div>
    );
  }

  return (
    <div className="card-institutional p-6 md:p-8">
      <h2 className="text-xl font-bold text-pabps-navy-800 mb-1">Formulaire de contact</h2>
      <p className="text-sm text-pabps-gray-600 mb-6">
        Tous les champs marqués <span className="text-red-500">*</span> sont obligatoires.
      </p>

      {status === "error" && (
        <div className="flex gap-3 p-4 rounded-xl bg-red-50 border border-red-200 mb-6">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-700">{errorMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="form-label" htmlFor="full_name">
              Nom complet <span className="text-red-500">*</span>
            </label>
            <input
              id="full_name"
              type="text"
              className={cn("form-input", errors.full_name && "border-red-400 focus:ring-red-400")}
              placeholder="Jean Dupont"
              {...register("full_name")}
            />
            {errors.full_name && <p className="form-error">{errors.full_name.message}</p>}
          </div>
          <div>
            <label className="form-label" htmlFor="email">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              id="email"
              type="email"
              className={cn("form-input", errors.email && "border-red-400 focus:ring-red-400")}
              placeholder="jean.dupont@exemple.cg"
              {...register("email")}
            />
            {errors.email && <p className="form-error">{errors.email.message}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="form-label" htmlFor="phone">Téléphone</label>
            <input
              id="phone"
              type="tel"
              className="form-input"
              placeholder="+242 06 XXX XX XX"
              {...register("phone")}
            />
          </div>
          <div>
            <label className="form-label" htmlFor="organization">Organisation</label>
            <input
              id="organization"
              type="text"
              className="form-input"
              placeholder="Nom de votre entreprise"
              {...register("organization")}
            />
          </div>
        </div>

        <div>
          <label className="form-label" htmlFor="subject_type">
            Type de demande <span className="text-red-500">*</span>
          </label>
          <select
            id="subject_type"
            className={cn("form-input", errors.subject_type && "border-red-400")}
            {...register("subject_type")}
          >
            <option value="">-- Sélectionner --</option>
            {SUBJECT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          {errors.subject_type && <p className="form-error">{errors.subject_type.message}</p>}
        </div>

        <div>
          <label className="form-label" htmlFor="port_concerne">
            Port concerné
          </label>
          <select
            id="port_concerne"
            className="form-input"
            {...register("port_concerne")}
          >
            <option value="">-- Sélectionner un port (optionnel) --</option>
            {PORT_OPTIONS.map((port) => (
              <option key={port.value} value={port.value}>
                {port.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="form-label" htmlFor="subject">
            Objet <span className="text-red-500">*</span>
          </label>
          <input
            id="subject"
            type="text"
            className={cn("form-input", errors.subject && "border-red-400 focus:ring-red-400")}
            placeholder="Résumez votre demande en quelques mots"
            {...register("subject")}
          />
          {errors.subject && <p className="form-error">{errors.subject.message}</p>}
        </div>

        <div>
          <label className="form-label" htmlFor="message">
            Message <span className="text-red-500">*</span>
          </label>
          <textarea
            id="message"
            rows={6}
            className={cn("form-input resize-none", errors.message && "border-red-400 focus:ring-red-400")}
            placeholder="Décrivez votre demande en détail..."
            {...register("message")}
          />
          {errors.message && <p className="form-error">{errors.message.message}</p>}
        </div>

        <div className="p-4 rounded-xl bg-pabps-gray-50 border border-pabps-gray-200">
          <label className="flex gap-3 cursor-pointer">
            <input
              type="checkbox"
              className="mt-0.5 w-4 h-4 rounded border-pabps-gray-300 text-pabps-navy focus:ring-pabps-blue-600"
              {...register("consent_given")}
            />
            <span className="text-sm text-pabps-gray-700">
              J&apos;accepte que mes données personnelles soient utilisées pour traiter ma demande,
              conformément à la{" "}
              <a
                href="/politique-confidentialite"
                className="text-pabps-blue-800 underline hover:text-pabps-navy"
              >
                politique de confidentialité
              </a>{" "}
              du PABPS. <span className="text-red-500">*</span>
            </span>
          </label>
          {errors.consent_given && (
            <p className="form-error mt-2 ml-7">{errors.consent_given.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={status === "loading"}
          className="btn-primary w-full sm:w-auto disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {status === "loading" ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Envoi en cours...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Envoyer le message
            </>
          )}
        </button>
      </form>
    </div>
  );
}
