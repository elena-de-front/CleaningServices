import style from "./whyUs.module.scss";
import Button from "../button";
import Icon from "../icon";
import Photo from "../photo";
import SectionHeading from "../sectionHeading";
import { benefits } from "../../content/company";

export default function WhyUs() {
	return (
		<>
			<section
				className={style.whyUs}
				id='about'
				aria-labelledby='about-title'
			>
				<div className={style.whyUs__photo}>
					<Photo name='mainBanner' sizes='100vw' />
				</div>
				<div className={style.whyUs__inner}>
					<div className={style.whyUs__content}>
						<SectionHeading
							id='about-title'
							eyebrow='Чому ми'
							title='Більше, ніж просто прибирання'
						/>
						<p className={style.whyUs__text}>
							Ми дбаємо про кожну деталь, щоб ваш простір був
							чистішим, здоровішим і комфортнішим.
						</p>
						<Button size='small' href='#stats'>
							Дізнатися більше
						</Button>
					</div>
					<ul
						className={style.whyUs__list}
						id='benefits'
						aria-label='Переваги'
					>
						{benefits.map((benefit) => (
							<li key={benefit.label} className={style.whyUs__item}>
								<span className={style.whyUs__icon}>
									<Icon name={benefit.icon} />
								</span>
								{benefit.label}
							</li>
						))}
					</ul>
				</div>
			</section>
		</>
	);
}
