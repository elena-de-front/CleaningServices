import { useState } from "react";
import style from "./formProduct.module.scss";

interface IFormState {
	name: string;
	price: string;
	quantity: string;
}
interface IProduct {
	name: string;
	price: number;
	quantity: number;
	id: number;
}
const defaultProduct = {
	name: "",
	price: "",
	quantity: "",
};

interface IProps {
	addProduct: (product: IProduct) => void;
}

export default function FormProduct({ addProduct }: IProps) {
	const [product, setProduct] = useState<IFormState>(defaultProduct);

	function createProduct(e: { preventDefault: () => void }) {
		e.preventDefault();
		const newProduct: IProduct = {
			name: product.name,
			price: Number(product.price),
			quantity: Number(product.quantity),
			id: Date.now(),
		};
		setProduct(defaultProduct);

		addProduct(newProduct);
	}
	return (
		<>
			<form className={style.form}>
				<input
					type='text'
					placeholder='name'
					value={product.name}
					onChange={(e) =>
						setProduct({ ...product, name: e.target.value })
					}
				></input>
				<input
					type='number'
					placeholder='price'
					value={product.price}
					onChange={(e) =>
						setProduct({
							...product,
							price: e.target.value,
						})
					}
				></input>
				<input
					type='number'
					placeholder='quantity'
					value={product.quantity}
					onChange={(e) =>
						setProduct({
							...product,
							quantity: e.target.value,
						})
					}
				></input>
				<button onClick={createProduct}>Add Product</button>
			</form>
		</>
	);
}
