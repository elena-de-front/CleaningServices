import type { IServiceOption } from "../content/site";

// Итог = max(минимум, ставка × количество + выбранные опции), docs/admin.md, раздел 10
export function calculatePrice(
	unitPrice: number,
	minPrice: number,
	quantity: number,
	options: IServiceOption[],
) {
	let sum = unitPrice * quantity;

	for (const option of options) {
		sum = sum + option.price;
	}

	return Math.max(minPrice, sum);
}
