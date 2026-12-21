import type { IconName } from "@/components/icon";
import type { ImageName } from "./images";

export interface ILinkItem {
	label: string;
	href: string;
}

export interface IServiceOption {
	title: string;
	price: number;
}

export interface IService {
	slug: string;
	title: string;
	text: string;
	icon: IconName;
	image: ImageName;
	highlights: string[];
	unit: "m2" | "window";
	unitPrice: number;
	minPrice: number;
	minQuantity: number;
	maxQuantity: number;
	defaultQuantity: number;
	options: IServiceOption[];
}

export interface IIconItem {
	label: string;
	icon: IconName;
}

export const headerLinks: ILinkItem[] = [
	{ label: "Послуги", href: "#services" },
	{ label: "Про нас", href: "#about" },
	{ label: "Переваги", href: "#benefits" },
	{ label: "Відгуки", href: "#reviews" },
];

export const footerLinks: ILinkItem[] = [
	{ label: "Послуги", href: "#services" },
	{ label: "Про нас", href: "#about" },
	{ label: "Відгуки", href: "#reviews" },
	{ label: "Контакти", href: "#contact" },
];

// ВНИМАНИЕ: тарифы и опции демонстрационные и НЕ УТВЕРЖДЕНЫ (docs/admin.md, раздел 13).
// Не публиковать сайт с ними до согласования. Цены в гривнах.
export const services: IService[] = [
	{
		slug: "home",
		title: "Прибирання житла",
		text: "Бездоганний дім для вашого комфорту",
		icon: "home",
		image: "first",
		highlights: [],
		unit: "m2",
		unitPrice: 45,
		minPrice: 1200,
		minQuantity: 20,
		maxQuantity: 500,
		defaultQuantity: 50,
		options: [
			{ title: "Миття духовки", price: 300 },
			{ title: "Миття холодильника", price: 250 },
			{ title: "Прибирання балкону", price: 300 },
		],
	},
	{
		slug: "office",
		title: "Комерційне прибирання",
		text: "Простір для продуктивної роботи",
		icon: "briefcase",
		image: "second",
		highlights: [],
		unit: "m2",
		unitPrice: 35,
		minPrice: 2000,
		minQuantity: 30,
		maxQuantity: 2000,
		defaultQuantity: 100,
		options: [
			{ title: "Прибирання санвузлів", price: 500 },
			{ title: "Прибирання кухонної зони", price: 400 },
			{ title: "Миття скляних перегородок", price: 600 },
		],
	},
	{
		slug: "windows",
		title: "Миття вікон",
		text: "Кришталево чистий краєвид",
		icon: "window",
		image: "third",
		highlights: ["Без розводів", "Професійно", "Безпечно"],
		unit: "window",
		unitPrice: 200,
		minPrice: 600,
		minQuantity: 1,
		maxQuantity: 50,
		defaultQuantity: 4,
		options: [
			{ title: "Миття балкону", price: 300 },
			{ title: "Миття москітних сіток", price: 200 },
			{ title: "Видалення складних забруднень", price: 250 },
		],
	},
	{
		slug: "renovation",
		title: "Прибирання після ремонту",
		text: "Ідеальний результат після будь-якого ремонту",
		icon: "roller",
		image: "fourth",
		highlights: [],
		unit: "m2",
		unitPrice: 80,
		minPrice: 2500,
		minQuantity: 20,
		maxQuantity: 500,
		defaultQuantity: 50,
		options: [
			{ title: "Миття вікон після ремонту", price: 800 },
			{ title: "Видалення будівельного пилу з меблів", price: 500 },
			{ title: "Вивіз дрібного сміття", price: 600 },
		],
	},
];
