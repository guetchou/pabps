import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MapPin, Phone, Mail, Clock, Printer } from "lucide-react";
import StreamFieldRenderer from "@/components/cms/StreamFieldRenderer";
import ContactForm from "@/components/contact/ContactForm";
import PageHeader from "@/components/layout/PageHeader";
import { getContactPage } from "@/lib/api";
import { stripHtml } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getContactPage();
  if (!page) {
    return {
      title: "Contact",
      description: "Contactez le Port Autonome de Brazzaville et Ports Secondaires.",
    };
  }

  return {
    title: page.title,
    description: page.search_description || stripHtml(page.intro) || undefined,
  };
}

function HtmlContent({
  html,
  className,
}: {
  html: string;
  className?: string;
}) {
  return (
    <div
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default async function ContactPage() {
  const page = await getContactPage();
  if (!page) notFound();

  const subtitle = stripHtml(page.intro);
  const hasAsideContent = Boolean(
    page.address || page.phone || page.email || page.fax || page.office_hours || page.map_embed_url
  );

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={subtitle || undefined}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: page.title, href: "/contact" },
        ]}
      />

      <div className="section-py">
        <div className="container-site space-y-10">
          {page.intro && (
            <div
              className="prose-institutional max-w-3xl text-pabps-gray-700"
              dangerouslySetInnerHTML={{ __html: page.intro }}
            />
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2 space-y-8">
              <ContactForm />

              {page.body && page.body.length > 0 && (
                <div className="card-institutional p-6 md:p-8">
                  <StreamFieldRenderer blocks={page.body} />
                </div>
              )}
            </div>

            {hasAsideContent && (
              <aside className="space-y-6">
                <div className="card-institutional p-6 sticky top-24">
                  <h2 className="font-bold text-pabps-navy-800 text-lg mb-5 pb-4 border-b border-pabps-gray-200">
                    Coordonnées
                  </h2>

                  <div className="space-y-5 text-sm">
                    {page.address && (
                      <div className="flex gap-3">
                        <MapPin className="w-5 h-5 text-pabps-gold flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-pabps-gray-800">Adresse</p>
                          <HtmlContent
                            html={page.address}
                            className="prose-institutional prose-p:my-0 prose-p:text-pabps-gray-600 max-w-none mt-0.5"
                          />
                        </div>
                      </div>
                    )}

                    {page.phone && (
                      <div className="flex gap-3">
                        <Phone className="w-5 h-5 text-pabps-gold flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-pabps-gray-800">Téléphone</p>
                          <a
                            href={`tel:${page.phone.replace(/\s/g, "")}`}
                            className="text-pabps-blue-800 hover:text-pabps-navy transition-colors mt-0.5 block"
                          >
                            {page.phone}
                          </a>
                        </div>
                      </div>
                    )}

                    {page.fax && (
                      <div className="flex gap-3">
                        <Printer className="w-5 h-5 text-pabps-gold flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-pabps-gray-800">Fax</p>
                          <p className="text-pabps-gray-600 mt-0.5">{page.fax}</p>
                        </div>
                      </div>
                    )}

                    {page.email && (
                      <div className="flex gap-3">
                        <Mail className="w-5 h-5 text-pabps-gold flex-shrink-0" />
                        <div>
                          <p className="font-semibold text-pabps-gray-800">Email</p>
                          <a
                            href={`mailto:${page.email}`}
                            className="text-pabps-blue-800 hover:text-pabps-navy transition-colors mt-0.5 block"
                          >
                            {page.email}
                          </a>
                        </div>
                      </div>
                    )}

                    {page.office_hours && (
                      <div className="flex gap-3">
                        <Clock className="w-5 h-5 text-pabps-gold flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-pabps-gray-800">Horaires</p>
                          <HtmlContent
                            html={page.office_hours}
                            className="prose-institutional prose-p:my-0 prose-p:text-pabps-gray-600 max-w-none mt-0.5"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {page.map_embed_url && (
                  <div className="card-institutional p-3">
                    <iframe
                      src={page.map_embed_url}
                      title={`Carte ${page.title}`}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="w-full h-72 rounded-xl border-0"
                    />
                  </div>
                )}
              </aside>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
