import type { ReactNode } from "react";
import style from "./icon.module.scss";

const icons = {
	arrow: <path d='M4 12h16m-6-6 6 6-6 6' />,
	chevron: <path d='m9 5 7 7-7 7' />,
	play: <path d='M8 5.5v13l10.5-6.5z' fill='currentColor' />,
	menu: <path d='M4 7h16M4 12h16M4 17h16' />,
	close: <path d='m6 6 12 12M18 6 6 18' />,
	phone: (
		<path d='M6.5 3.5h3l1.5 4.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2 4.5 1.5v3c0 1.4-1 2.5-2.5 2.5C10.5 20 4 13.5 4 6c0-1.5 1.1-2.5 2.5-2.5z' />
	),
	check: <path d='m5 12.5 4.5 4.5L19 7.5' />,
	plus: <path d='M12 5v14M5 12h14' />,
	minus: <path d='M5 12h14' />,
	info: (
		<>
			<circle cx='12' cy='12' r='9' />
			<path d='M12 11v5.5M12 7.5v.5' />
		</>
	),
	shield: (
		<>
			<path d='M12 3c2.4 1.8 4.9 2.6 8 2.7V11c0 5-3.2 8.4-8 10-4.8-1.6-8-5-8-10V5.7C7.1 5.6 9.6 4.8 12 3z' />
			<path d='m8.5 11.8 2.5 2.5 4.5-4.8' />
		</>
	),
	leaf: (
		<>
			<path d='M20 4C10.5 4 5 7.5 5 13.5 5 17 7.3 19 10.2 19 16.5 19 20 13 20 4z' />
			<path d='M4 21c1.5-4.5 4.5-8 9.5-10.5' />
		</>
	),
	clock: (
		<>
			<circle cx='12' cy='12' r='9' />
			<path d='M12 6.5V12l3.5 2' />
		</>
	),
	home: (
		<>
			<path d='m3 11.5 9-8 9 8' />
			<path d='M5.5 9.5V20h4.5v-5.5h4V20h4.5V9.5' />
		</>
	),
	briefcase: (
		<>
			<rect x='3' y='7.5' width='18' height='12.5' rx='1.5' />
			<path d='M8.5 7.5V4.5h7v3M3 13h18M12 11.5v3' />
		</>
	),
	window: <path d='M4 4h16v16H4zM12 4v16M4 12h16' />,
	roller: (
		<>
			<rect x='4' y='3.5' width='14' height='5.5' rx='1.5' />
			<path d='M18 6.2h2.5v5H12V14' />
			<rect x='10.5' y='14' width='3' height='7' rx='1' />
		</>
	),
	gem: <path d='M7 4h10l4 5.5L12 20.5 3 9.5zM3 9.5h18M7 4l5 16.5L17 4M8.7 9.5 12 4l3.3 5.5' />,
	bolt: <path d='M13.5 3 5 13.5h6L9.5 21 19 10h-6.5z' />,
	headset: (
		<>
			<path d='M4.5 14v-2a7.5 7.5 0 0 1 15 0v2M19.5 17.5c0 2-2 3-5 3' />
			<rect x='3.5' y='12.5' width='3.5' height='6' rx='1.5' />
			<rect x='17' y='12.5' width='3.5' height='6' rx='1.5' />
		</>
	),
	star: (
		<path
			d='m12 3 2.7 5.8 6.300.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1L7.6 14 3 9.6l6.3-.8z'
			fill='currentColor'
			stroke='none'
		/>
	),
	instagram: (
		<>
			<rect x='4' y='4' width='16' height='16' rx='4.5' />
			<circle cx='12' cy='12' r='3.7' />
			<circle cx='16.6' cy='7.4' r='0.6' fill='currentColor' />
		</>
	),
	facebook: (
		<path
			d='M13.7 21v-7.7h2.7l.4-3.1h-3.1V8.3c0-.900.3-1.5 1.6-1.5h1.6V4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.2H7.8v3.1h2.7V21z'
			fill='currentColor'
			stroke='none'
		/>
	),
	youtube: (
		<path
			d='M6 6h12a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V9a3 3 0 0 1 3-3zm4.2 3.2v5.6l4.8-2.8z'
			fill='currentColor'
			stroke='none'
		/>
	),
	linkedin: (
		<path
			d='M5 9.5h3V19H5zM6.5 5a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4zM10 9.5h2.9v1.3c.5-.9 1.5-1.6 3-1.6 3 0 3.6 2 3.6 4.5V19h-3v-4.7c0-1.2 0-2.6-1.6-2.6s-1.9 1.2-1.9 2.5V19h-3z'
			fill='currentColor'
			stroke='none'
		/>
	),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof icons;

interface IProps {
	name: IconName;
}

// Размер иконки берётся из font-size, цвет из color
export default function Icon({ name }: IProps) {
	return (
		<>
			<svg className={style.icon} viewBox='0 0 24 24' aria-hidden='true'>
				{icons[name]}
			</svg>
		</>
	);
}
