import style from "./callToAction.module.scss";
import BookingButton from "../bookingButton";
import Foam from "../foam";

export default function CallToAction() {
	return (
		<>
			<section
				className={style.callToAction}
				id='contact'
				aria-labelledby='contact-title'
			>
				<Foam variant='ctaTop' />
				<Foam variant='ctaBottom' />
				<div className={style.callToAction__inner}>
					<div>
						<h2
							className={style.callToAction__title}
							id='contact-title'
						>
							Готові до бездоганної чистоти?
						</h2>
						<p className={style.callToAction__text}>
							Замовте прибирання сьогодні та відчуйте різницю!
						</p>
					</div>
					<BookingButton size='large' />
				</div>
			</section>
		</>
	);
}
