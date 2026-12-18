import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { ReactNode } from "react";
import style from "./photo.module.scss";
import { images, type ImageName } from "../../content/images";

interface IProps {
	name: ImageName;
	sizes: string;
	// Только для главного изображения первого экрана
	preload?: boolean;
	// Отдаляет фото вглубь: видно весь кадр, края уходят в фон
	far?: boolean;
	// Что показать, пока файла нет
	fallback?: ReactNode;
}

// Заполняет родителя (ему нужен position)
export default function Photo({ name, sizes, preload, far, fallback }: IProps) {
	const image = images[name];
	const imagePath = path.join(process.cwd(), "public", "images", image.file);

	let photoClass = style.photo;

	if (far) {
		photoClass = style.photo_far;
	}

	// Пока файла нет, вместо фото тёмный блок
	if (!existsSync(imagePath)) {
		let hint = fallback;

		if (hint === undefined && process.env.NODE_ENV === "development") {
			hint = `${image.file} · ${image.width}×${image.height}`;
		}

		return (
			<>
				<div className={style.photo__placeholder} aria-hidden='true'>
					{hint}
				</div>
			</>
		);
	}

	return (
		<>
			<div className={photoClass}>
				<Image
					src={`/images/${image.file}`}
					alt={image.alt}
					fill
					sizes={sizes}
					preload={preload}
				/>
			</div>
		</>
	);
}
