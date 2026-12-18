import style from "./stats.module.scss";
import Photo from "../photo";
import { companyName, stats } from "../../content/company";

export default function Stats() {
	return (
		<>
			<section
				className={style.stats}
				id='stats'
				aria-label={`${companyName} у цифрах`}
			>
				<div className={style.stats__photo}>
					<Photo
						name='statsCity'
						sizes='(min-width: 1380px) 1380px, 100vw'
						fallback=''
					/>
				</div>
				<ul className={style.stats__list}>
					{stats.map((stat) => (
						<li key={stat.label} className={style.stats__item}>
							<strong className={style.stats__value}>
								{stat.value}
							</strong>
							{stat.label}
						</li>
					))}
				</ul>
			</section>
		</>
	);
}
