import style from "./serviceCard.module.scss";
import Icon from "../icon";
import Photo from "../photo";
import type { IService } from "../../content/site";

interface IProps {
	service: IService;
}

export default function ServiceCard({ service }: IProps) {
	return (
		<>
			<article className={style.serviceCard}>
				<div className={style.serviceCard__photo}>
					<Photo
						name={service.image}
						sizes='(min-width: 1100px) 310px, (min-width: 768px) 50vw, 100vw'
					/>
				</div>
				<span className={style.serviceCard__icon}>
					<Icon name={service.icon} />
				</span>
				<h3 className={style.serviceCard__title}>{service.title}</h3>
				<p className={style.serviceCard__text}>{service.text}</p>
			</article>
		</>
	);
}
