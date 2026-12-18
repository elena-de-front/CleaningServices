import style from "./hero.module.scss";
import BookingButton from "../bookingButton";
import Foam from "../foam";
import Icon from "../icon";
import Photo from "../photo";
import { trustBadges, videoUrl } from "../../content/company";

export default function Hero() {
	const videoLabel = (
		<>
			<span className={style.hero__play}>
				<Icon name='play' />
			</span>
			Дивитися відео
		</>
	);

	let videoButton;

	if (videoUrl) {
		videoButton = (
			<a className={style.hero__video} href={videoUrl}>
				{videoLabel}
			</a>
		);
	} else {
		videoButton = (
			<button className={style.hero__video} type='button' disabled>
				{videoLabel}
			</button>
		);
	}

	return (
		<>
			<section className={style.hero} aria-labelledby='hero-title'>
				<div className={style.hero__photo}>
					<Photo name='hero' sizes='100vw' preload far />
				</div>
				<div className={style.hero__content}>
					{/* Подпись внутри H1, чтобы в заголовке был запрос «клінінгові послуги» */}
					<h1 className={style.hero__title} id='hero-title'>
						<span className={style.hero__eyebrow}>
							Преміальні клінінгові послуги
						</span>
						Бездоганний простір для кращого{" "}
						<span className={style.hero__accent}>життя</span>
					</h1>
					<p className={style.hero__text}>
						Професійне прибирання будинків та офісів. Сучасні
						рішення, ідеальний результат.
					</p>
					<div className={style.hero__actions}>
						<BookingButton />
						{videoButton}
					</div>
					<ul className={style.hero__badges}>
						{trustBadges.map((badge) => (
							<li key={badge.label} className={style.hero__badge}>
								<Icon name={badge.icon} />
								<p>{badge.label}</p>
							</li>
						))}
					</ul>
				</div>
				<Foam variant='hero' />
			</section>
		</>
	);
}
