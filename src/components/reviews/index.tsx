import style from "./reviews.module.scss";
import Photo from "../photo";
import ReviewCard from "../reviewCard";
import ReviewsSlider from "../reviewsSlider";
import SectionHeading from "../sectionHeading";
import { reviews } from "../../content/company";

export default function Reviews() {
	const heading = (
		<SectionHeading
			id='reviews-title'
			eyebrow='Відгуки'
			title='Що кажуть наші клієнти'
		/>
	);

	const slides = reviews.map((review) => (
		<ReviewCard key={review.author} review={review} />
	));

	return (
		<>
			<section
				className={style.reviews}
				id='reviews'
				aria-labelledby='reviews-title'
			>
				<ReviewsSlider heading={heading} slides={slides} />
				<div className={style.reviews__photo}>
					<Photo
						name='reviewInterior'
						sizes='(min-width: 1100px) 350px, 100vw'
					/>
				</div>
			</section>
		</>
	);
}
