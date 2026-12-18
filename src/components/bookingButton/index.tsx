"use client";

import Button from "../button";

interface IProps {
	size?: "small" | "medium" | "large";
}

export default function BookingButton({ size }: IProps) {
	function openDialog() {
		const dialog = document.getElementById("booking-dialog");

		if (dialog instanceof HTMLDialogElement) {
			dialog.showModal();
		}
	}

	return (
		<>
			<Button size={size} onClick={openDialog}>
				Замовити прибирання
			</Button>
		</>
	);
}
