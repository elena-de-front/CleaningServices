import type { ReactNode } from "react";
import style from "./button.module.scss";
import Icon from "../icon";

interface IProps {
	children: ReactNode;
	variant?: "primary" | "outline" | "dark";
	size?: "small" | "medium" | "large";
	// Со ссылкой получается <a>, без неё <button>
	href?: string | null;
	type?: "button" | "submit";
	disabled?: boolean;
	onClick?: () => void;
}

export default function Button({
	children,
	variant,
	size,
	href,
	type = "button",
	disabled,
	onClick,
}: IProps) {
	let variantClass = style.button_primary;
	let sizeClass = style.button_medium;

	if (variant === "outline") {
		variantClass = style.button_outline;
	} else if (variant === "dark") {
		variantClass = style.button_dark;
	}

	if (size === "small") {
		sizeClass = style.button_small;
	} else if (size === "large") {
		sizeClass = style.button_large;
	}

	const buttonClass = `${style.button} ${variantClass} ${sizeClass}`;

	const content = (
		<>
			{children}
			<span className={style.button__icon}>
				<Icon name='arrow' />
			</span>
		</>
	);

	if (href) {
		return (
			<>
				<a className={buttonClass} href={href}>
					{content}
				</a>
			</>
		);
	}

	return (
		<>
			<button
				className={buttonClass}
				type={type}
				disabled={disabled}
				onClick={onClick}
			>
				{content}
			</button>
		</>
	);
}
