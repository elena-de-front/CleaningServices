import Car from "../car";

interface ICar {
	model: string;
	brand: string;
	id: number;
}

interface IProps {
	cars: ICar[];
}

export default function CarsList({ cars }: IProps) {
	return (
		<>
			<div>
				{cars.map((car) => (
					<Car key={car.id} car={car} />
				))}
			</div>
		</>
	);
}

// CarsList name=Sasha age=23 marks=[1,2,3]    -> props = {name:Sasha,age:23,marks:[1,2,3]}
