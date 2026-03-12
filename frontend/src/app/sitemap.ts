import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.pabps.cg";

// Pages statiques du site
const staticPages: MetadataRoute.Sitemap = [
  { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1.0 },
  { url: `${siteUrl}/le-pabps`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
  { url: `${siteUrl}/gouvernance`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
  { url: `${siteUrl}/organisation`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
  { url: `${siteUrl}/sites-portuaires`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
  { url: `${siteUrl}/prestations`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
  { url: `${siteUrl}/barremes`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
  { url: `${siteUrl}/textes-officiels`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
  { url: `${siteUrl}/publications`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
  { url: `${siteUrl}/actualites`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
  { url: `${siteUrl}/appels-offres`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
  { url: `${siteUrl}/documents`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
  { url: `${siteUrl}/contact`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.6 },
  { url: `${siteUrl}/carrieres`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.7 },
  { url: `${siteUrl}/faq`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
  { url: `${siteUrl}/mentions-legales`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
  { url: `${siteUrl}/politique-confidentialite`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    // Récupérer les pages dynamiques depuis l'API
    const [newsRes, pubsRes, tendersRes] = await Promise.allSettled([
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/actualites/?page_size=100`, { next: { revalidate: 3600 } }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/publications/?page_size=100`, { next: { revalidate: 3600 } }),
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/appels-offres/?page_size=100`, { next: { revalidate: 3600 } }),
    ]);

    const dynamicPages: MetadataRoute.Sitemap = [];

    if (newsRes.status === "fulfilled" && newsRes.value.ok) {
      const data = await newsRes.value.json();
      const items = data.results ?? data;
      for (const item of items) {
        dynamicPages.push({
          url: `${siteUrl}/actualites/${item.slug}`,
          lastModified: item.last_published_at ?? new Date(),
          changeFrequency: "weekly",
          priority: 0.7,
        });
      }
    }

    if (pubsRes.status === "fulfilled" && pubsRes.value.ok) {
      const data = await pubsRes.value.json();
      const items = data.results ?? data;
      for (const item of items) {
        dynamicPages.push({
          url: `${siteUrl}/publications/${item.slug}`,
          lastModified: item.last_published_at ?? new Date(),
          changeFrequency: "monthly",
          priority: 0.6,
        });
      }
    }

    if (tendersRes.status === "fulfilled" && tendersRes.value.ok) {
      const data = await tendersRes.value.json();
      const items = data.results ?? data;
      for (const item of items) {
        dynamicPages.push({
          url: `${siteUrl}/appels-offres/${item.slug}`,
          lastModified: item.last_published_at ?? new Date(),
          changeFrequency: "daily",
          priority: 0.8,
        });
      }
    }

    return [...staticPages, ...dynamicPages];
  } catch {
    return staticPages;
  }
}
