import { useState } from "react";

interface ICar {
	model: string;
	brand: string;
	id: number;
}

interface IProps {
	addCar: (car: ICar) => void;
}

export default function FormCar({ addCar }: IProps) {
	const [car, setCar] = useState<ICar>({ model: "", brand: "", id: 0 });

	function createCar(e: { preventDefault: () => void }) {
		e.preventDefault();
		const newCar = { ...car, id: Date.now() };
		setCar({ model: "", brand: "", id: 0 });
		addCar(newCar);
	}

	return (
		<>
			<form>
				<input
					type='text'
					placeholder='model'
					value={car.model}
					onChange={(e) => setCar({ ...car, model: e.target.value })}
				></input>
				<input
					type='text'
					placeholder='brand'
					value={car.brand}
					onChange={(e) => setCar({ ...car, brand: e.target.value })}
				></input>
				<button onClick={createCar}>Create car</button>
			</form>
		</>
	);
}
