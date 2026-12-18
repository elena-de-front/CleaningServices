import style from "./services.module.scss";
import ServiceCard from "../serviceCard";
import Button from "../button";
import SectionHeading from "../sectionHeading";
import { allServicesUrl } from "../../content/company";
import { services } from "../../content/site";

export default function Services() {
	return (
		<>
			<section
				className={style.services}
				id='services'
				aria-labelledby='services-title'
			>
				<div className={style.services__head}>
					<SectionHeading
						id='services-title'
						eyebrow='Наші послуги'
						title='Комплексні рішення для чистоти'
					/>
					<Button
						variant='outline'
						size='small'
						href={allServicesUrl}
						disabled={!allServicesUrl}
					>
						Усі послуги
					</Button>
				</div>
				<ul className={style.services__list}>
					{services.map((service) => (
						<li key={service.title} className={style.services__item}>
							<ServiceCard service={service} />
						</li>
					))}
				</ul>
			</section>
		</>
	);
}
