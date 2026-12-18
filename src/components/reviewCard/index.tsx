import style from "./reviewCard.module.scss";
import Icon from "../icon";
import Photo from "../photo";
import type { IReview } from "../../content/company";

interface IProps {
	review: IReview;
}

export default function ReviewCard({ review }: IProps) {
	const stars = Array.from({ length: review.rating });

	// Первая буква имени, пока нет фото
	const initial = (
		<span className={style.reviewCard__initial}>
			{review.author.charAt(0)}
		</span>
	);

	return (
		<>
			<figure className={style.reviewCard}>
				<div className={style.reviewCard__photo}>
					<Photo name={review.image} sizes='110px' fallback={initial} />
				</div>
				<div>
					<blockquote>«{review.text}»</blockquote>
					<figcaption className={style.reviewCard__author}>
						{review.author}
					</figcaption>
					<div
						className={style.reviewCard__rating}
						role='img'
						aria-label={`Оцінка: ${review.rating} з 5`}
					>
						{stars.map((_, index) => (
							<Icon key={index} name='star' />
						))}
					</div>
				</div>
			</figure>
		</>
	);
}
