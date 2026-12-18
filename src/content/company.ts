/**
 * ЗАГЛУШКИ С МАКЕТА: сайт демонстрационный, заказчика пока нет.
 * Заменить подтверждёнными данными, когда он появится.
 * Не использовать в Schema.org, пока данные не подтверждены.
 */
import type { IIconItem } from "./site";
import type { ImageName } from "./images";
import type { IconName } from "@/components/icon";

interface IStat {
	value: string;
	label: string;
}

export interface IReview {
	author: string;
	text: string;
	rating: number;
	image: ImageName;
}

export interface ISocialLink {
	label: string;
	icon: IconName;
	href: string | null;
}

export const companyName = "CleanPro";

export const trustBadges: IIconItem[] = [
	{ label: "Надійно та застраховано", icon: "shield" },
	{ label: "Екологічні засоби", icon: "leaf" },
	{ label: "Гнучкий графік", icon: "clock" },
];

export const benefits: IIconItem[] = [
	{ label: "Професійна команда", icon: "gem" },
	{ label: "Безпечні та екологічні засоби", icon: "leaf" },
	{ label: "Швидкий і надійний сервіс", icon: "bolt" },
	{ label: "Підтримка 24/7", icon: "headset" },
];

export const stats: IStat[] = [
	{ value: "10+", label: "років досвіду" },
	{ value: "5K+", label: "задоволених клієнтів" },
	{ value: "98%", label: "рівень задоволеності" },
];

export const reviews: IReview[] = [
	{
		author: "Анна С.",
		text: "CleanPro перетворили наш дім! Команда була професійною та уважною до деталей, а результат просто чудовий.",
		rating: 5,
		image: "reviewAnna",
	},
];

/** Ссылка на видео для кнопки «Дивитися відео». Пока null, кнопка неактивна. */
export const videoUrl: string | null = null;

/** Страница со всеми услугами. Пока null, кнопка «Усі послуги» неактивна. */
export const allServicesUrl: string | null = null;

/** Пока href равен null, иконка показывается без ссылки. */
export const socialLinks: ISocialLink[] = [
	{ label: "Instagram", icon: "instagram", href: null },
	{ label: "Facebook", icon: "facebook", href: null },
	{ label: "YouTube", icon: "youtube", href: null },
	{ label: "LinkedIn", icon: "linkedin", href: null },
];
