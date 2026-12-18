import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/seo";

// До публикации индексацию закрывает noindex в metadata, поэтому обход здесь разрешён
export default function robots(): MetadataRoute.Robots {
	return {
		rules: { userAgent: "*", allow: "/" },
		sitemap: new URL("/sitemap.xml", siteUrl).href,
	};
}
