"use client";

import { useRef, type ReactNode } from "react";
import style from "./mobileMenu.module.scss";
import Icon from "../icon";

interface IProps {
	children: ReactNode;
}

// Меню на popover: Escape, фокус и клик вне меню обрабатывает браузер
export default function MobileMenu({ children }: IProps) {
	const panelRef = useRef<HTMLDivElement>(null);

	// Клик по ссылке или кнопке внутри закрывает меню
	function closeMenu() {
		panelRef.current?.hidePopover();
	}

	return (
		<>
			<div className={style.mobileMenu}>
				<button
					className={style.mobileMenu__toggle}
					type='button'
					popoverTarget='mobile-menu'
					aria-label='Відкрити меню'
				>
					<Icon name='menu' />
				</button>
				<div
					className={style.mobileMenu__panel}
					id='mobile-menu'
					ref={panelRef}
					popover='auto'
				>
					<button
						className={style.mobileMenu__close}
						type='button'
						popoverTarget='mobile-menu'
						popoverTargetAction='hide'
						aria-label='Закрити меню'
					>
						<Icon name='close' />
					</button>
					<div className={style.mobileMenu__content} onClick={closeMenu}>
						{children}
					</div>
				</div>
			</div>
		</>
	);
}
