import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { getAllOffers } from "@/lib/data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: new Date() },
    { url: `${SITE_URL}/offers`, lastModified: new Date() },
    { url: `${SITE_URL}/compare`, lastModified: new Date() },
    { url: `${SITE_URL}/changelog`, lastModified: new Date() }
  ];
  const offers: MetadataRoute.Sitemap = getAllOffers().map((o) => ({
    url: `${SITE_URL}/offers/${o.id}`,
    lastModified: new Date(o.verifiedAt ?? o.lastCheckedAt)
  }));
  return [...base, ...offers];
}
