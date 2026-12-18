interface ICar {
	model: string;
	brand: string;
	id: number;
}
interface IProps {
	car: ICar;
}
export default function Car({ car }: IProps) {
	return (
		<>
			<div key={car.id}>
				<span>{car.model}</span>
				<span>{car.brand}</span>
				<span>{car.id}</span>
			</div>
		</>
	);
}

// const props = {
// 	user: {
// 		name: "Sasha",
// 		age: 23,
// 	},
// };

// const { user } = props;

// user.name;

// function test(props) {
// 	props.user.name;
// }

// function test({user}) {
// 	user.name;
// }
