import { useEffect, useState } from "react";
import Strings, { LABEL, BUTTON } from "@/components/Strings";
import { asset } from "@/lib/asset";

const LABEL_DROP = "cubic-bezier(0.34, 1.25, 0.64, 1)";

export default function KeyPopup({ onTake }: { onTake: () => void }) {
	const [keyShown, setKeyShown] = useState(false);
	useEffect(() => {
		const timer = setTimeout(() => setKeyShown(true), 20);
		return () => clearTimeout(timer);
	}, []);
	const take = () => {
		setKeyShown(false);
		onTake();
	};
	return (
		<div
			role="dialog"
			aria-modal
			aria-label="You found a key"
			className="fixed inset-0 z-25 flex items-center justify-center bg-black/40 backdrop-blur-[1px] transition-opacity duration-500"
			style={{ opacity: keyShown ? 1 : 0 }}
		>
			<div className="relative flex items-center gap-[4vw] portrait:gap-[6vw]">
				<div
					className="relative"
					style={{
						transition: `transform 900ms ${LABEL_DROP}`,
						transform: keyShown ? "translateY(0)" : "translateY(-120svh)",
					}}
				>
					<img
						src={asset("/imgs/stage/key.webp")}
						className="relative h-[62svh] portrait:h-[40svh] w-auto max-w-none test-shadow-darker"
						alt="An old key"
					/>
					<span
						aria-hidden
						data-string
						className="absolute w-[0.1vw] min-w-px bg-black/60 h-[200svh] bottom-[calc(100%-1.5svh)] left-[50%]"
					/>
				</div>
				<div className="flex flex-col items-center gap-[3svh]">
					<p
						className={`${LABEL} text-[4.5svh] portrait:text-[3svh]`}
						style={{
							zIndex: 2,
							transition: `transform 800ms ${LABEL_DROP} 150ms`,
							transform: keyShown ? "translateY(0)" : "translateY(-110svh)",
						}}
					>
						<Strings />
						You found a key!
					</p>
					<button
						onClick={take}
						autoFocus
						className={`${BUTTON} text-[3.4svh] portrait:text-[2.4svh]`}
						style={{
							zIndex: 1,
							transition: `transform 800ms ${LABEL_DROP} 300ms`,
							transform: keyShown ? "translateY(0)" : "translateY(-110svh)",
						}}
					>
						<Strings />
						Okay
					</button>
				</div>
			</div>
		</div>
	);
}
