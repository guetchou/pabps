import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFAQ } from "@/lib/api";
import PageHeader from "@/components/layout/PageHeader";
import FAQAccordion from "@/components/faq/FAQAccordion";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const page = await getFAQ();
  return {
    title: page?.title ?? "Foire aux questions",
    description:
      page?.intro ??
      "Retrouvez les réponses aux questions fréquemment posées sur le PABPS.",
  };
}

export default async function FAQPage() {
  const page = await getFAQ();
  if (!page) notFound();

  return (
    <>
      <PageHeader
        title={page.title}
        subtitle={page.intro}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "FAQ", href: "/faq" },
        ]}
      />

      <section className="container-site py-12 max-w-3xl">
        <FAQAccordion
          items={(page.faqs ?? [])
            .filter((item) => item.type === "faq")
            .map((item) => item.value)}
        />
      </section>
    </>
  );
}
