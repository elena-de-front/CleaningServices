interface IImageItem {
	/** Имя файла в public/images. Пока файла нет, показывается тёмный блок. */
	file: string;
	alt: string;
	/** Рекомендуемый размер исходника, px */
	width: number;
	height: number;
}

export const images = {
	hero: {
		file: "banner.png",
		alt: "Клінерка в рукавичках миє панорамне вікно у вітальні",
		width: 1672,
		height: 796,
	},
	/** Фото карточек услуг */
	first: {
		file: "first.png",
		alt: "Світла вітальня у квартирі після прибирання",
		width: 1448,
		height: 1086,
	},
	second: {
		file: "second.png",
		alt: "Чистий офіс зі скляними перегородками після прибирання",
		width: 1672,
		height: 941,
	},
	third: {
		file: "third.png",
		alt: "Чисті панорамні вікна з видом на місто",
		width: 1672,
		height: 941,
	},
	fourth: {
		file: "fourth.png",
		alt: "Прибрана вітальня з мармуровим каміном",
		width: 1672,
		height: 941,
	},
	mainBanner: {
		file: "MainBanner.png",
		alt: "Професійний пилосос, мийні засоби та рушники для прибирання",
		width: 1672,
		height: 941,
	},
	/** Фон блока с цифрами: вечерний город за панорамными окнами */
	statsCity: { file: "fone.png", alt: "", width: 2048, height: 768 },
	reviewAnna: { file: "review-anna.jpg", alt: "", width: 400, height: 400 },
	reviewInterior: {
		file: "review-interior.jpg",
		alt: "Вітальня з панорамними вікнами після прибирання",
		width: 1200,
		height: 700,
	},
} satisfies Record<string, IImageItem>;

export type ImageName = keyof typeof images;
