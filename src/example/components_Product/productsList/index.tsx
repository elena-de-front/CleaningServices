import Product from "../product";
import style from "./productList.module.scss";

interface IProduct {
	name: string;
	price: number;
	quantity: number;
	id: number;
}

interface IProps {
	products: IProduct[];
}

export default function ProductList({ products }: IProps) {
	return (
		<>
			<div className={style.list}>
				{products.map((product) => (
					<Product key={product.id} product={product} />
				))}
			</div>
		</>
	);
}
