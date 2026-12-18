import BookingDialog from "@/components/bookingDialog";
import Bubbles from "@/components/bubbles";
import CallToAction from "@/components/callToAction";
import Footer from "@/components/footer";
import Header from "@/components/header";
import Hero from "@/components/hero";
import Reviews from "@/components/reviews";
import Services from "@/components/services";
import Stats from "@/components/stats";
import WhyUs from "@/components/whyUs";
import { companyName } from "@/content/company";
import { siteDescription, siteTitle, siteUrl } from "@/content/seo";

// Адрес главной всегда со слэшем на конце, как в sitemap.ts
const homeUrl = new URL("/", siteUrl).href;

// Только сайт и страница: данные компании пока вымышленные, в Schema.org их не добавлять
const jsonLd = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "WebSite",
			"@id": `${homeUrl}#website`,
			name: companyName,
			url: homeUrl,
			inLanguage: "uk",
		},
		{
			"@type": "WebPage",
			"@id": `${homeUrl}#webpage`,
			url: homeUrl,
			name: siteTitle,
			description: siteDescription,
			inLanguage: "uk",
			isPartOf: { "@id": `${homeUrl}#website` },
		},
	],
};

export default function HomePage() {
	return (
		<>
			<script
				type='application/ld+json'
				dangerouslySetInnerHTML={{
					// Замена «<» защищает от XSS (рекомендация документации Next.js)
					__html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
				}}
			/>
			<Header />
			<main>
				<Hero />
				<Services />
				<WhyUs />
				<Stats />
				<Reviews />
				<CallToAction />
			</main>
			<Footer />
			<Bubbles />
			<BookingDialog />
		</>
	);
}
