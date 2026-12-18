import style from "./foam.module.scss";
import FoamLayer from "../foamLayer";
import { foamWaves, type FoamVariant } from "./waves";

interface IProps {
	variant: FoamVariant;
}

const variantClasses = {
	header: style.foam_header,
	hero: style.foam_hero,
	ctaTop: style.foam_ctaTop,
	ctaBottom: style.foam_ctaBottom,
};

// Родителю нужен position: relative
export default function Foam({ variant }: IProps) {
	return (
		<>
			<div
				className={`${style.foam} ${variantClasses[variant]}`}
				aria-hidden='true'
			>
				{foamWaves[variant].map((wave, index) => (
					<FoamLayer
						key={index}
						id={`foam-${variant}-${index}`}
						wave={wave}
					/>
				))}
			</div>
		</>
	);
}
