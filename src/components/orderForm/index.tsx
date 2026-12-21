import { useActionState, useState } from "react";
import style from "./orderForm.module.scss";
import Button from "../button";
import { submitBooking, type IBookingState } from "../bookingDialog/submitBooking";

interface IField {
	name: "name" | "phone";
	label: string;
	type: string;
	autoComplete: string;
	placeholder?: string;
}

interface IProps {
	// Делает id полей уникальными: на странице несколько калькуляторов
	idPrefix: string;
	onBack: () => void;
}

const defaultState: IBookingState = {
	status: "idle",
	errors: {},
	values: { name: "", phone: "" },
};

const fields: IField[] = [
	{ name: "name", label: "Ім’я", type: "text", autoComplete: "name" },
	{
		name: "phone",
		label: "Телефон",
		type: "tel",
		autoComplete: "tel",
		placeholder: "+380",
	},
];

export default function OrderForm({ idPrefix, onBack }: IProps) {
	const [state, formAction, isPending] = useActionState(
		submitBooking,
		defaultState,
	);
	const [consent, setConsent] = useState<boolean>(false);
	const [consentError, setConsentError] = useState<string>("");

	let buttonText = "Надіслати заявку";
	let statusText = "";

	if (isPending) {
		buttonText = "Надсилаємо…";
	}

	if (state.status === "demo") {
		statusText =
			"Дякуємо! Це демонстрація: заявку не збережено і не надіслано менеджеру.";
	}

	// Галочка пока демонстрационная: проверяется только в браузере
	function checkConsent(e: { preventDefault: () => void }) {
		if (!consent) {
			e.preventDefault();
			setConsentError("Потрібна ваша згода");
		}
	}

	let consentErrorText;

	if (consentError) {
		consentErrorText = (
			<p className={style.orderForm__error} id={`${idPrefix}-consent-error`}>
				{consentError}
			</p>
		);
	}

	return (
		<>
			<form
				className={style.orderForm}
				action={formAction}
				onSubmit={checkConsent}
				noValidate
			>
				<p className={style.orderForm__note}>
					Демонстраційна форма: заявка не зберігається і не надсилається
					менеджеру.
				</p>
				{fields.map((field) => {
					const id = `${idPrefix}-${field.name}`;
					const error = state.errors[field.name];
					const errorId = `${id}-error`;

					let errorText;

					if (error) {
						errorText = (
							<p className={style.orderForm__error} id={errorId}>
								{error}
							</p>
						);
					}

					return (
						<div key={field.name} className={style.orderForm__field}>
							<label htmlFor={id}>{field.label}</label>
							<input
								className={style.orderForm__input}
								id={id}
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
				<label className={style.orderForm__consent}>
					<input
						className={style.orderForm__checkbox}
						type='checkbox'
						defaultChecked={consent}
						required
						aria-invalid={Boolean(consentError)}
						aria-describedby={consentError && `${idPrefix}-consent-error`}
						onChange={(e) => {
							setConsent(e.target.checked);
							setConsentError("");
						}}
					/>
					Я згоден(на) на обробку персональних даних
				</label>
				{consentErrorText}
				<Button variant='dark' type='submit' disabled={isPending}>
					{buttonText}
				</Button>
				<button type='button' className={style.orderForm__back} onClick={onBack}>
					Назад
				</button>
				<p className={style.orderForm__status} role='status'>
					{statusText}
				</p>
			</form>
		</>
	);
}
