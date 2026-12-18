/** [число гребней на период, амплитуда, сдвиг фазы] */
type Harmonic = [cycles: number, amplitude: number, phase: number];

export interface IWave {
	harmonics: Harmonic[];
	/** Средний уровень волны от верха viewBox */
	baseline: number;
	/** Время прохождения одного периода, с */
	duration: number;
	reverse?: boolean;
	/** solid закрывает фон под волной цветом страницы, glass остаётся прозрачной */
	fill: "glass" | "solid";
}

export type FoamVariant = "header" | "hero" | "ctaTop" | "ctaBottom";

export const PERIOD = 1440;
export const HEIGHT = 320;

const SEGMENTS = 14;

export const foamWaves: Record<FoamVariant, IWave[]> = {
	header: [
		{ harmonics: [[1, 40, 0.6], [2, 20, 2]], baseline: 132, duration: 46, reverse: true, fill: "glass" },
		{ harmonics: [[1, 46, 4.3], [2, 18, 0.4]], baseline: 104, duration: 34, fill: "glass" },
	],
	hero: [
		{ harmonics: [[1, 40, 3.4], [2, 24, 1.2]], baseline: 104, duration: 52, reverse: true, fill: "glass" },
		{ harmonics: [[2, 30, 4.4], [3, 10, 0.5]], baseline: 122, duration: 38, fill: "glass" },
		{ harmonics: [[1, 26, 1.1], [2, 26, 0.2], [3, 8, 2]], baseline: 146, duration: 60, fill: "solid" },
	],
	ctaTop: [
		{ harmonics: [[1, 30, 2.6], [2, 24, 0.8]], baseline: 64, duration: 56, reverse: true, fill: "glass" },
		{ harmonics: [[1, 22, 0.4], [2, 26, 5.4]], baseline: 70, duration: 42, fill: "glass" },
	],
	ctaBottom: [
		{ harmonics: [[1, 60, 1.3], [2, 40, 4.6]], baseline: 170, duration: 48, reverse: true, fill: "glass" },
		{ harmonics: [[1, 50, 1.7], [2, 46, 0.3]], baseline: 200, duration: 36, fill: "glass" },
	],
};

/** Бесшовная линия волны длиной в два периода: сумма синусоид, переведённая в кривые Безье */
export function createWaveLine({ harmonics, baseline }: IWave): string {
	const step = PERIOD / SEGMENTS;
	function round(value: number) {
		return Math.round(value * 10) / 10;
	}

	function pointAt(index: number) {
		const x = index * step;
		let y = baseline;
		let slope = 0;

		for (const [cycles, amplitude, phase] of harmonics) {
			const frequency = (2 * Math.PI * cycles) / PERIOD;
			y += amplitude * Math.sin(frequency * x + phase);
			slope += amplitude * frequency * Math.cos(frequency * x + phase);
		}

		return { x, y, slope };
	}

	let line = `M0 ${round(pointAt(0).y)}`;

	for (let index = 1; index <= SEGMENTS * 2; index++) {
		const from = pointAt(index - 1);
		const to = pointAt(index);
		const handle = step / 3;

		line +=
			`C${round(from.x + handle)} ${round(from.y + from.slope * handle)}` +
			` ${round(to.x - handle)} ${round(to.y - to.slope * handle)}` +
			` ${round(to.x)} ${round(to.y)}`;
	}

	return line;
}
