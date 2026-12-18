"use server";

export interface IBookingState {
	status: "idle" | "invalid" | "demo";
	errors: { name?: string; phone?: string };
	values: { name: string; phone: string };
}

function readField(data: FormData, field: string) {
	const value = data.get(field);

	if (typeof value === "string") {
		return value.trim().slice(0, 100);
	}

	return "";
}

export async function submitBooking(_previous: IBookingState, data: FormData): Promise<IBookingState> {
	const values = { name: readField(data, "name"), phone: readField(data, "phone") };
	const errors: IBookingState["errors"] = {};

	if (values.name.length < 2) {
		errors.name = "Вкажіть ваше ім’я";
	}

	const digits = values.phone.replace(/\D/g, "");

	if (!/^[\d\s()+-]+$/.test(values.phone) || digits.length < 10 || digits.length > 15) {
		errors.phone = "Вкажіть номер у форматі +380 XX XXX XX XX";
	}

	if (errors.name || errors.phone) {
		return { status: "invalid", errors, values };
	}

	// Демо-сайт без заказчика: данные не сохраняются и никуда не отправляются.
	// Когда появится заказчик, отправку заявки подключить здесь.
	return { status: "demo", errors, values: { name: "", phone: "" } };
}
