import { companyName } from "./company";

/** Адрес сайта. Пока не задан в NEXT_PUBLIC_SITE_URL, сайт закрыт от индексации. */
const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const isIndexable = Boolean(configuredUrl);
export const siteUrl = configuredUrl || "http://localhost:3000";

/**
 * Ключевые запросы без привязки к городу (решение 2026-12-18):
 * клінінгові послуги, прибирання квартир / будинків / офісів,
 * миття вікон, прибирання після ремонту.
 */
export const siteTitle = `Клінінгові послуги — прибирання квартир та офісів | ${companyName}`;
export const siteDescription =
	"Клінінгові послуги для дому та бізнесу: прибирання квартир, будинків і офісів, миття вікон, прибирання після ремонту. Залиште заявку онлайн.";
