import style from "./foamLayer.module.scss";
import { createWaveLine, HEIGHT, PERIOD, type IWave } from "../foam/waves";

interface IProps {
	id: string;
	wave: IWave;
}

// Ширина и прозрачность мягкого блика под гребнем: замена дорогому blur
const sheen = Array.from({ length: 14 }, (_, step) => ({
	width: Math.round(150 * (1 - step / 14) ** 1.6) + 4,
	opacity: 0.014 + step * 0.0022,
}));

export default function FoamLayer({ id, wave }: IProps) {
	const line = createWaveLine(wave);
	const area = `${line}V${HEIGHT}H0Z`;

	let driftClass = style.foamLayer__drift;

	if (wave.reverse) {
		driftClass = `${style.foamLayer__drift} ${style.foamLayer__drift_reverse}`;
	}

	let baseGradient;
	let baseArea;

	// Непрозрачная волна закрывает фон под собой цветом страницы
	if (wave.fill === "solid") {
		baseGradient = (
			<linearGradient id={`${id}-base`} x2='0' y2='1'>
				<stop offset='0' stopColor='#3b404b' stopOpacity='0.55' />
				<stop offset='0.5' stopColor='#23272f' stopOpacity='0.96' />
				<stop offset='1' stopColor='#14171c' />
			</linearGradient>
		);
		baseArea = <path d={area} fill={`url(#${id}-base)`} />;
	}

	return (
		<>
			<div className={style.foamLayer}>
				<svg
					className={driftClass}
					style={{ animationDuration: `${wave.duration}s` }}
					viewBox={`0 0 ${PERIOD * 2} ${HEIGHT}`}
					preserveAspectRatio='none'
				>
					<defs>
						<linearGradient
							id={`${id}-tone`}
							gradientUnits='userSpaceOnUse'
							x2={PERIOD}
							spreadMethod='repeat'
						>
							<stop offset='0' stopColor='#7d9cc4' stopOpacity='0.42' />
							<stop offset='0.3' stopColor='#4a5a74' stopOpacity='0.2' />
							<stop offset='0.55' stopColor='#c9b9ac' stopOpacity='0.3' />
							<stop offset='0.8' stopColor='#8f9db5' stopOpacity='0.22' />
							<stop offset='1' stopColor='#7d9cc4' stopOpacity='0.42' />
						</linearGradient>
						<linearGradient
							id={`${id}-rim`}
							gradientUnits='userSpaceOnUse'
							x2={PERIOD}
							spreadMethod='repeat'
						>
							<stop offset='0' stopColor='#fff' stopOpacity='0.35' />
							<stop offset='0.16' stopColor='#fff' stopOpacity='0.95' />
							<stop offset='0.36' stopColor='#dfe8f7' stopOpacity='0.3' />
							<stop offset='0.6' stopColor='#fff4e6' stopOpacity='0.9' />
							<stop offset='0.82' stopColor='#dfe8f7' stopOpacity='0.28' />
							<stop offset='1' stopColor='#fff' stopOpacity='0.35' />
						</linearGradient>
						{baseGradient}
						<clipPath id={`${id}-clip`}>
							<path d={area} />
						</clipPath>
						<path id={`${id}-line`} d={line} />
					</defs>

					{baseArea}

					<g
						clipPath={`url(#${id}-clip)`}
						fill='none'
						stroke={`url(#${id}-rim)`}
					>
						<path d={area} fill={`url(#${id}-tone)`} stroke='none' />
						{sheen.map((stripe) => (
							<use
								key={stripe.width}
								href={`#${id}-line`}
								strokeWidth={stripe.width}
								strokeOpacity={stripe.opacity}
							/>
						))}
					</g>
					<use
						className={style.foamLayer__rim}
						href={`#${id}-line`}
						fill='none'
						stroke={`url(#${id}-rim)`}
					/>
				</svg>
			</div>
		</>
	);
}
