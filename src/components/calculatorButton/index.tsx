"use client";

import Button from "../button";

interface IProps {
	slug: string;
}

export default function CalculatorButton({ slug }: IProps) {
	function openDialog() {
		const dialog = document.getElementById(`calculator-${slug}`);

		if (dialog instanceof HTMLDialogElement) {
			dialog.showModal();
		}
	}

	return (
		<>
			<Button variant='outline' size='small' onClick={openDialog}>
				Розрахувати вартість
			</Button>
		</>
	);
}
