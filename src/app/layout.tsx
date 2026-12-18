import type { Metadata, Viewport } from "next";
import { Google_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { companyName } from "@/content/company";
import {
	isIndexable,
	siteDescription,
	siteTitle,
	siteUrl,
} from "@/content/seo";
import "./globals.scss";

const font = Google_Sans({
	subsets: ["cyrillic", "latin"],
	display: "swap",
	fallback: ["Arial", "sans-serif"],
	adjustFontFallback: false,
	variable: "--font-main",
});

// Картинку для соцсетей Next.js берёт из opengraph-image.jpg рядом
export const metadata: Metadata = {
	metadataBase: new URL(siteUrl),
	title: siteTitle,
	description: siteDescription,
	alternates: { canonical: "/" },
	robots: { index: isIndexable, follow: isIndexable },
	openGraph: {
		type: "website",
		locale: "uk_UA",
		siteName: companyName,
		url: "/",
		title: siteTitle,
		description: siteDescription,
	},
	twitter: {
		card: "summary_large_image",
		title: siteTitle,
		description: siteDescription,
	},
};

export const viewport: Viewport = {
	themeColor: "#14171c",
};

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="uk" className={font.variable} data-scroll-behavior="smooth">
			<body>{children}</body>
		</html>
	);
}
