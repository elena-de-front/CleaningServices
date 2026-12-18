"use client";

import { useRef, type ReactNode } from "react";
import style from "./reviewsSlider.module.scss";
import Icon from "../icon";

interface IProps {
	heading: ReactNode;
	slides: ReactNode[];
}

export default function ReviewsSlider({ heading, slides }: IProps) {
	const trackRef = useRef<HTMLUListElement>(null);
	const isSingle = slides.length < 2;

	function scrollTrack(direction: number) {
		const track = trackRef.current;

		if (track) {
			track.scrollBy({ left: direction * track.clientWidth });
		}
	}

	return (
		<>
			<div className={style.reviewsSlider}>
				<div className={style.reviewsSlider__head}>
					{heading}
					<div className={style.reviewsSlider__controls}>
						<button
							className={`${style.reviewsSlider__button} ${style.reviewsSlider__button_previous}`}
							type='button'
							aria-label='Попередній відгук'
							disabled={isSingle}
							onClick={() => scrollTrack(-1)}
						>
							<Icon name='chevron' />
						</button>
						<button
							className={style.reviewsSlider__button}
							type='button'
							aria-label='Наступний відгук'
							disabled={isSingle}
							onClick={() => scrollTrack(1)}
						>
							<Icon name='chevron' />
						</button>
					</div>
				</div>
				<ul className={style.reviewsSlider__track} ref={trackRef}>
					{slides.map((slide, index) => (
						<li key={index} className={style.reviewsSlider__slide}>
							{slide}
						</li>
					))}
				</ul>
			</div>
		</>
	);
}
