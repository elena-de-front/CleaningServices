import type { CSSProperties } from "react";
import style from "./bubbles.module.scss";

interface IBubble {
	left: number; // положение по горизонтали, % ширины экрана
	size: number; // диаметр, px
	duration: number; // время подъёма, с
	progress: number; // доля пути, пройденная к моменту загрузки (0–1)
}

// Крупные пузырьки держатся у краёв, чтобы не мешать чтению.
// Чётные скрываются на мобильных.
const bubbles: IBubble[] = [
	{ left: 2, size: 46, duration: 34, progress: 0.35 },
	{ left: 8, size: 16, duration: 26, progress: 0.7 },
	{ left: 94, size: 40, duration: 38, progress: 0.6 },
	{ left: 89, size: 24, duration: 29, progress: 0.2 },
	{ left: 5, size: 22, duration: 30, progress: 0.9 },
	{ left: 64, size: 38, duration: 40, progress: 0.82 },
	{ left: 97, size: 20, duration: 25, progress: 0.4 },
	{ left: 26, size: 12, duration: 28, progress: 0.15 },
	{ left: 91, size: 12, duration: 22, progress: 0.85 },
	{ left: 47, size: 14, duration: 33, progress: 0.5 },
	{ left: 12, size: 10, duration: 24, progress: 0.1 },
	{ left: 78, size: 16, duration: 31, progress: 0.05 },
];

// Передаёт параметры пузырька в SCSS
function createBubbleStyle(bubble: IBubble) {
	return {
		"--left": `${bubble.left}%`,
		"--size": `${bubble.size}px`,
		"--duration": `${bubble.duration}s`,
		"--progress": bubble.progress,
	} as CSSProperties;
}

export default function Bubbles() {
	return (
		<>
			<div className={style.bubbles} aria-hidden='true'>
				{bubbles.map((bubble) => (
					<span
						key={bubble.left}
						className={style.bubbles__item}
						style={createBubbleStyle(bubble)}
					>
						<span className={style.bubbles__sphere} />
					</span>
				))}
			</div>
		</>
	);
}
