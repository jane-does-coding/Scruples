import { useStage } from "@/components/Stage";
import { asset, srcSet } from "@/lib/asset";
import { BILL_IMAGES, billsFor } from "@/lib/shop";
import usePortrait from "@/components/usePortrait";

export default function MoneyStick() {
	const { money } = useStage();
	const { fives, ones } = billsFor(money);
	const bills = [
		...Array.from({ length: fives }, () => BILL_IMAGES.five),
		...Array.from({ length: ones }, () => BILL_IMAGES.one),
	];
	const portrait = usePortrait();
	const unit = portrait ? "svh" : "vw";
	const k = portrait ? 1.2 : 1;
	const width = (6 + Math.max(bills.length - 1, 0) * 1.5) * k;
	const mid = (bills.length - 1) / 2;

	return (
		<div className="relative h-[12svh]" style={{ width: `${width}${unit}` }}>
			<img
				src={asset("/imgs/stage/popsicle-stick.webp")}
				className="h-[25svh] w-[2.5vw] portrait:w-[3svh] max-w-none absolute bottom-[-18svh] left-[50%] -translate-x-[50%]"
				alt="Wooden popsicle stick holding up the money"
			/>
			{bills.map((src, i) => (
				<img
					key={i}
					src={src}
					srcSet={srcSet([
						["/imgs/shop/money-240.webp", 240],
						["/imgs/shop/money.webp", 399],
					])}
					sizes="(orientation: portrait) 7.2svh, 6vw"
					loading="lazy"
					className="absolute bottom-0 w-[6vw] portrait:w-[7.2svh] max-w-none origin-bottom"
					style={{
						left: `${i * 1.5 * k}${unit}`,
						rotate: `${(i - mid) * 6}deg`,
						marginBottom: `${(mid - Math.abs(i - mid)) * 1.2}svh`,
					}}
					alt="A banknote"
				/>
			))}
			<span className="absolute bottom-[-1svh] right-[-1.5vw] portrait:right-[-2svh] z-1 bg-white border-[0.2svh] border-black px-[0.5vw] text-[2.5svh] leading-tight scribbler">
				${money}
			</span>
		</div>
	);
}
