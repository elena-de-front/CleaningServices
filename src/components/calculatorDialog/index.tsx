"use client";

import {
	useEffect,
	useRef,
	useState,
	type MouseEvent,
	type ReactNode,
} from "react";
import style from "./calculatorDialog.module.scss";
import Button from "../button";
import Icon from "../icon";
import OrderForm from "../orderForm";
import QuantityCounter from "../quantityCounter";
import { phone } from "../../lib/config";
import { calculatePrice } from "../../lib/price";
import type { IService } from "../../content/site";

interface IProps {
	service: IService;
	// Photo работает только на сервере, поэтому приходит готовым
	photo: ReactNode;
}

export default function CalculatorDialog({ service, photo }: IProps) {
	const [value, setValue] = useState<string>(String(service.defaultQuantity));
	const [selected, setSelected] = useState<string[]>([]);
	const [step, setStep] = useState<"calculator" | "order">("calculator");
	const panelRef = useRef<HTMLDivElement>(null);

	const dialogId = `calculator-${service.slug}`;
	const quantity = Number(value);
	const isValid =
		Number.isInteger(quantity) &&
		quantity >= service.minQuantity &&
		quantity <= service.maxQuantity;

	let quantityLabel = "Площа, м²";
	let quantityStep = 5;

	if (service.unit === "window") {
		quantityLabel = "Кількість вікон";
		quantityStep = 1;
	}

	let priceText = "—";
	let quantityError;

	if (isValid) {
		const options = service.options.filter((option) =>
			selected.includes(option.title),
		);
		const price = calculatePrice(
			service.unitPrice,
			service.minPrice,
			quantity,
			options,
		);
		priceText = `${price.toLocaleString("uk-UA")} грн`;
	} else {
		quantityError = (
			<p className={style.calculatorDialog__error} id={`${dialogId}-error`}>
				Введіть ціле число від {service.minQuantity} до{" "}
				{service.maxQuantity}
			</p>
		);
	}

	let highlights;

	if (service.highlights.length > 0) {
		highlights = (
			<ul className={style.calculatorDialog__highlights}>
				{service.highlights.map((highlight) => (
					<li key={highlight} className={style.calculatorDialog__highlight}>
						<span className={style.calculatorDialog__check}>
							<Icon name='check' />
						</span>
						{highlight}
					</li>
				))}
			</ul>
		);
	}

	// После смены шага переносим фокус на новое содержимое
	useEffect(() => {
		if (panelRef.current?.closest("dialog")?.open) {
			panelRef.current.focus();
		}
	}, [step]);

	function toggleOption(title: string, checked: boolean) {
		if (checked) {
			setSelected([...selected, title]);
		} else {
			setSelected(selected.filter((item) => item !== title));
		}
	}

	// Клик по тёмному фону вокруг окна закрывает его
	function closeDialog(e: MouseEvent<HTMLDialogElement>) {
		if (e.target === e.currentTarget) {
			e.currentTarget.close();
		}
	}

	return (
		<>
			<dialog
				className={style.calculatorDialog}
				id={dialogId}
				aria-labelledby={`${dialogId}-title`}
				onClick={closeDialog}
				onClose={() => setStep("calculator")}
			>
				<div className={style.calculatorDialog__body}>
					<form method='dialog' className={style.calculatorDialog__closeForm}>
						<button
							className={style.calculatorDialog__close}
							aria-label='Закрити калькулятор'
						>
							<Icon name='close' />
						</button>
					</form>
					<div className={style.calculatorDialog__aside}>
						<div className={style.calculatorDialog__photo}>{photo}</div>
						<p className={style.calculatorDialog__badge}>
							<Icon name={service.icon} />
							{service.title}
						</p>
						<p className={style.calculatorDialog__slogan}>{service.text}</p>
						{highlights}
					</div>
					<div
						className={style.calculatorDialog__panel}
						ref={panelRef}
						tabIndex={-1}
					>
						<h2
							className={style.calculatorDialog__title}
							id={`${dialogId}-title`}
						>
							{service.title}
						</h2>
						<div hidden={step !== "calculator"}>
							<div className={style.calculatorDialog__content}>
								<p>Розрахуйте вартість послуги за декілька кліків</p>
								<label
									className={style.calculatorDialog__label}
									htmlFor={`${dialogId}-quantity`}
								>
									<Icon name={service.icon} />
									{quantityLabel}
								</label>
								<QuantityCounter
									id={`${dialogId}-quantity`}
									value={value}
									min={service.minQuantity}
									max={service.maxQuantity}
									step={quantityStep}
									invalid={!isValid}
									describedBy={quantityError && `${dialogId}-error`}
									onChange={setValue}
								/>
								{quantityError}
								<fieldset className={style.calculatorDialog__options}>
									<legend className={style.calculatorDialog__label}>
										<Icon name='star' />
										Додатково
									</legend>
									{service.options.map((option) => (
										<label
											key={option.title}
											className={style.calculatorDialog__option}
										>
											<input
												className={style.calculatorDialog__checkbox}
												type='checkbox'
												checked={selected.includes(option.title)}
												onChange={(e) =>
													toggleOption(option.title, e.target.checked)
												}
											/>
											<span>{option.title}</span>
											<span className={style.calculatorDialog__extra}>
												+ {option.price} грн
											</span>
										</label>
									))}
								</fieldset>
								<div className={style.calculatorDialog__total}>
									<div role='status'>
										<p>Попередня вартість</p>
										<p className={style.calculatorDialog__price}>
											{priceText}
										</p>
									</div>
									<p className={style.calculatorDialog__hint}>
										<Icon name='info' />
										Остаточна вартість уточнюється після огляду.
									</p>
								</div>
								<a className={style.calculatorDialog__call} href={phone.href}>
									<Icon name='phone' />
									Подзвонити {phone.label}
								</a>
								<p className={style.calculatorDialog__divider}>або</p>
								<Button
									variant='dark'
									disabled={!isValid}
									onClick={() => setStep("order")}
								>
									Замовити послугу
								</Button>
							</div>
						</div>
						<div hidden={step !== "order"}>
							<OrderForm
								idPrefix={dialogId}
								onBack={() => setStep("calculator")}
							/>
						</div>
					</div>
				</div>
			</dialog>
		</>
	);
}
