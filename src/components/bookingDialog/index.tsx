"use client";

import { useActionState, type MouseEvent } from "react";
import style from "./bookingDialog.module.scss";
import Button from "../button";
import Icon from "../icon";
import { submitBooking, type IBookingState } from "./submitBooking";

interface IField {
	name: "name" | "phone";
	label: string;
	type: string;
	autoComplete: string;
	placeholder?: string;
}

const defaultState: IBookingState = {
	status: "idle",
	errors: {},
	values: { name: "", phone: "" },
};

const fields: IField[] = [
	{ name: "name", label: "Ваше ім’я", type: "text", autoComplete: "name" },
	{
		name: "phone",
		label: "Телефон",
		type: "tel",
		autoComplete: "tel",
		placeholder: "+380",
	},
];

export default function BookingDialog() {
	const [state, formAction, isPending] = useActionState(
		submitBooking,
		defaultState,
	);

	let buttonText = "Надіслати заявку";
	let statusText = "";

	if (isPending) {
		buttonText = "Надсилаємо…";
	}

	if (state.status === "demo") {
		statusText =
			"Дякуємо! Це демонстраційний сайт, тому заявка нікуди не надсилається.";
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
				className={style.bookingDialog}
				id='booking-dialog'
				aria-labelledby='booking-title'
				onClick={closeDialog}
			>
				<div className={style.bookingDialog__body}>
					<form method='dialog'>
						<button
							className={style.bookingDialog__close}
							aria-label='Закрити форму'
						>
							<Icon name='close' />
						</button>
					</form>
					<h2 className={style.bookingDialog__title} id='booking-title'>
						Замовити прибирання
					</h2>
					<p className={style.bookingDialog__text}>
						Залиште ім’я та номер телефону, щоб ми могли обговорити
						деталі.
					</p>
					<form
						className={style.bookingDialog__form}
						action={formAction}
						noValidate
					>
						{fields.map((field) => {
							const error = state.errors[field.name];
							const errorId = `booking-${field.name}-error`;

							let errorText;

							if (error) {
								errorText = (
									<p
										className={style.bookingDialog__error}
										id={errorId}
									>
										{error}
									</p>
								);
							}

							return (
								<div
									key={field.name}
									className={style.bookingDialog__field}
								>
									<label htmlFor={`booking-${field.name}`}>
										{field.label}
									</label>
									<input
										className={style.bookingDialog__input}
										id={`booking-${field.name}`}
										name={field.name}
										type={field.type}
										autoComplete={field.autoComplete}
										placeholder={field.placeholder}
										maxLength={100}
										defaultValue={state.values[field.name]}
										required
										aria-invalid={Boolean(error)}
										aria-describedby={error && errorId}
									/>
									{errorText}
								</div>
							);
						})}
						<Button type='submit' disabled={isPending}>
							{buttonText}
						</Button>
						<p className={style.bookingDialog__status} role='status'>
							{statusText}
						</p>
					</form>
				</div>
			</dialog>
		</>
	);
}
