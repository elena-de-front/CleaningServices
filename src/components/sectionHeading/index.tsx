import style from "./sectionHeading.module.scss";

interface IProps {
	id: string;
	eyebrow: string;
	title: string;
}

export default function SectionHeading({ id, eyebrow, title }: IProps) {
	return (
		<>
			<div>
				<p className={style.sectionHeading__eyebrow}>{eyebrow}</p>
				<h2 className={style.sectionHeading__title} id={id}>
					{title}
				</h2>
			</div>
		</>
	);
}
