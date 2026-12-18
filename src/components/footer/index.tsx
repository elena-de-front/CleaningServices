import style from "./footer.module.scss";
import Icon from "../icon";
import Logo from "../logo";
import Navigation from "../navigation";
import { socialLinks, type ISocialLink } from "../../content/company";
import { footerLinks } from "../../content/site";

export default function Footer() {
	// Пока адреса соцсети нет, иконка показывается без ссылки
	function createSocial(social: ISocialLink) {
		if (social.href) {
			return (
				<a
					className={`${style.footer__social} ${style.footer__social_link}`}
					href={social.href}
					target='_blank'
					rel='noopener noreferrer'
					aria-label={social.label}
				>
					<Icon name={social.icon} />
				</a>
			);
		}

		return (
			<span className={style.footer__social}>
				<Icon name={social.icon} />
			</span>
		);
	}

	return (
		<>
			<footer className={style.footer}>
				<div className={style.footer__inner}>
					<Logo />
					<Navigation label='Навігація у футері' links={footerLinks} />
					<ul className={style.footer__socials}>
						{socialLinks.map((social) => (
							<li key={social.label}>{createSocial(social)}</li>
						))}
					</ul>
				</div>
			</footer>
		</>
	);
}
