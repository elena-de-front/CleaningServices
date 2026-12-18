import style from "./product.module.scss";

interface IProduct {
	name: string;
	price: number;
	quantity: number;
	id: number;
}

interface IProps {
	product: IProduct;
}

export default function Product({ product }: IProps) {
	return (
		<>
			<div className={style.card}>
				<div className={style.badge}></div>
				<div className={style.info}>
					<p className={style.name}>{product.name}</p>
					<p className={style.details}>
						{product.price} × {product.quantity}
					</p>
				</div>
				<p className={style.sum}>{product.price * product.quantity}</p>
			</div>
		</>
	);
}
