import style from "./quantityCounter.module.scss";
import Icon from "../icon";

interface IProps {
	id: string;
	value: string;
	min: number;
	max: number;
	step: number;
	invalid: boolean;
	describedBy?: string;
	onChange: (value: string) => void;
}

export default function QuantityCounter({
	id,
	value,
	min,
	max,
	step,
	invalid,
	describedBy,
	onChange,
}: IProps) {
	const quantity = Number(value);

	// Кнопки не дают выйти за границы услуги
	function changeQuantity(difference: number) {
		const next = Math.round(quantity) + difference;
		onChange(String(Math.min(max, Math.max(min, next))));
	}

	return (
		<>
			<div className={style.quantityCounter}>
				<button
					type='button'
					className={style.quantityCounter__button}
					aria-label='Зменшити кількість'
					disabled={quantity <= min}
					onClick={() => changeQuantity(-step)}
				>
					<Icon name='minus' />
				</button>
				<input
					className={style.quantityCounter__input}
					id={id}
					type='number'
					inputMode='numeric'
					min={min}
					max={max}
					value={value}
					aria-invalid={invalid}
					aria-describedby={describedBy}
					onChange={(e) => onChange(e.target.value)}
				/>
				<button
					type='button'
					className={style.quantityCounter__button}
					aria-label='Збільшити кількість'
					disabled={quantity >= max}
					onClick={() => changeQuantity(step)}
				>
					<Icon name='plus' />
				</button>
			</div>
		</>
	);
}
