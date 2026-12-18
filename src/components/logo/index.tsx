import Link from "next/link";
import style from "./logo.module.scss";
import { companyName } from "../../content/company";

export default function Logo() {
	return (
		<>
			<Link className={style.logo} href='/'>
				<svg
					className={style.logo__mark}
					viewBox='0 0 34 32'
					aria-hidden='true'
				>
					<path d='M2 15.5 17 2.5l15 13M6 13v16h7.5v-7a3.5 3.5 0 0 1 7 0v7H28V13M8 9.5V5M26 9.5V5' />
				</svg>
				<span className={style.logo__text}>
					<span className={style.logo__name}>{companyName}</span>
					<span className={style.logo__tagline}>Клінінгові послуги</span>
				</span>
			</Link>
		</>
	);
}
