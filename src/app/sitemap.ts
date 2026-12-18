import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/seo";

export default function sitemap(): MetadataRoute.Sitemap {
	return [{ url: new URL("/", siteUrl).href }];
}
