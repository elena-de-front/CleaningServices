import style from "./navigation.module.scss";
import type { ILinkItem } from "../../content/site";

interface IProps {
	label: string;
	links: ILinkItem[];
	vertical?: boolean;
}

export default function Navigation({ label, links, vertical }: IProps) {
	let listClass = style.navigation__list;

	if (vertical) {
		listClass = `${style.navigation__list} ${style.navigation__list_vertical}`;
	}

	return (
		<>
			<nav aria-label={label}>
				<ul className={listClass}>
					{links.map((link) => (
						<li key={link.href}>
							<a className={style.navigation__link} href={link.href}>
								{link.label}
							</a>
						</li>
					))}
				</ul>
			</nav>
		</>
	);
}
