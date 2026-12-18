import type { IconName } from "@/components/icon";
import type { ImageName } from "./images";

export interface ILinkItem {
	label: string;
	href: string;
}

export interface IService {
	title: string;
	text: string;
	icon: IconName;
	image: ImageName;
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

export const services: IService[] = [
	{
		title: "Прибирання житла",
		text: "Бездоганний дім для вашого комфорту",
		icon: "home",
		image: "first",
	},
	{
		title: "Комерційне прибирання",
		text: "Простір для продуктивної роботи",
		icon: "briefcase",
		image: "second",
	},
	{
		title: "Миття вікон",
		text: "Кришталево чистий краєвид",
		icon: "window",
		image: "third",
	},
	{
		title: "Прибирання після ремонту",
		text: "Ідеальний результат після будь-якого ремонту",
		icon: "roller",
		image: "fourth",
	},
];
