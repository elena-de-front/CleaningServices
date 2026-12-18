import style from "./header.module.scss";
import BookingButton from "../bookingButton";
import Foam from "../foam";
import Logo from "../logo";
import MobileMenu from "../mobileMenu";
import Navigation from "../navigation";
import { headerLinks } from "../../content/site";

export default function Header() {
	return (
		<>
			<header className={style.header}>
				<Foam variant='header' />
				<div className={style.header__inner}>
					<Logo />
					<div className={style.header__desktop}>
						<Navigation label='Головна навігація' links={headerLinks} />
					</div>
					<div className={style.header__desktop}>
						<BookingButton size='small' />
					</div>
					<MobileMenu>
						<Navigation
							label='Мобільна навігація'
							links={headerLinks}
							vertical
						/>
						<BookingButton />
					</MobileMenu>
				</div>
			</header>
		</>
	);
}
