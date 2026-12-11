"use client";

import { useEffect, useRef, useState } from "react";
import Strings, { LABEL, BUTTON } from "@/components/Strings";
import { asset } from "@/lib/asset";
import * as sound from "@/lib/sound";

export type BirdPhase = "hidden" | "flying" | "perched" | "talking" | "gone";

const FLIGHT_MS = 1000;
const MOVE_MS = 900;
const DROP = "cubic-bezier(0.34, 1.25, 0.64, 1)";

const FLIGHT: [x: number, y: number][] = [
	[55, -30],
	[30, -22],
	[12, -10],
	[3, -3],
	[0, 0],
];

const FACTS = [
	"One of the oldest paintings ever found shows a wild pig and three little people, in a cave on Sulawesi, Indonesia. It's at least 51,200 years old!",
	"Aboriginal Australian artists have been making rock art for tens of thousands of years. It's one of the longest-running art traditions on Earth.",
	"The Benin Bronzes were cast in bronze and brass by guilds of artists in the Kingdom of Benin, in what is now Nigeria, starting about 800 years ago.",
	"Kente cloth comes from Ghana, woven by Asante and Ewe weavers. Every pattern has its own name and meaning.",
	"Van Gogh collected hundreds of Japanese woodblock prints, and copied some of them in paint.",
	"Hilma af Klint, a Swedish painter, made abstract paintings in 1906 - years before Kandinsky, who usually gets the credit for inventing it.",
];

const hang = (shown: boolean, delay = 0) => ({
	visibility: shown ? ("visible" as const) : ("hidden" as const),
	transition: `transform 800ms ${DROP} ${shown ? delay : 0}ms`,
	transform: shown ? "translateY(0)" : "translateY(-120svh)",
});

export default function Bird({
	phase,
	onPerchClick,
	onBye,
}: {
	phase: BirdPhase;
	onPerchClick: () => void;
	onBye: () => void;
}) {
	const outer = useRef<HTMLDivElement>(null);
	const inner = useRef<HTMLDivElement>(null);
	const [fact, setFact] = useState(0);
	const flown = useRef(false);

	useEffect(() => {
		const el = outer.current;
		if (!el || phase !== "flying" || flown.current) return;
		flown.current = true;
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const last = FLIGHT.length - 1;
		const flight = el.animate(
			FLIGHT.map(([x, y], i) => ({
				transform: `translate(${x}vw, ${y}svh)`,
				offset: i / last,
			})),
			{ duration: FLIGHT_MS, easing: "ease-out" },
		);
		const bob = inner.current?.animate(
			[
				{ translate: "0 0", rotate: "-4deg" },
				{ translate: "0 -1.2svh", rotate: "4deg" },
				{ translate: "0 0", rotate: "-4deg" },
			],
			{ duration: 250, iterations: FLIGHT_MS / 250 },
		);
		return () => {
			flight.cancel();
			bob?.cancel();
		};
	}, [phase]);

	const talking = phase === "talking";
	const perched = phase === "perched";
	const say = () => {
		sound.click();
		setFact((f) => (f + 1) % FACTS.length);
	};

	return (
		<div
			ref={outer}
			className="absolute z-6 pointer-events-none left-[78%] top-[-8.3svh] portrait:top-[-6.5svh] [--tx:-30vw] [--ty:14svh] portrait:[--tx:-60vw] portrait:[--ty:-4svh]"
			style={{
				visibility: phase === "hidden" ? "hidden" : "visible",
				transform:
					phase === "gone"
						? "translate(0, -130svh)"
						: talking
							? "translate(var(--tx), var(--ty))"
							: "translate(0, 0)",
				transition: `transform ${MOVE_MS}ms ${phase === "gone" ? "ease-in" : "ease-in-out"}`,
			}}
		>
			<div ref={inner} className="relative">
				<span
					aria-hidden
					data-string
					className="absolute w-[0.1vw] min-w-px bg-black/60 h-[200svh] bottom-[calc(100%-2svh)] left-[45%]"
				/>
				<img
					role={perched ? "button" : undefined}
					tabIndex={perched ? 0 : -1}
					aria-label={perched ? "A little bird on a string" : undefined}
					onClick={(e) => {
						if (!perched) return;
						e.stopPropagation();
						onPerchClick();
					}}
					onKeyDown={(e) => {
						if (!perched || (e.key !== "Enter" && e.key !== " ")) return;
						e.preventDefault();
						e.stopPropagation();
						onPerchClick();
					}}
					src={asset("/imgs/stage/bird.webp")}
					className={`relative h-[11svh] portrait:h-[7svh] w-auto max-w-none test-shadow-darker ${perched ? "pointer-events-auto cursor-pointer" : ""}`}
					style={{
						scale: talking ? "-1 1" : "1 1",
						transition: "scale 300ms ease",
					}}
					alt="A little bird on a string"
				/>
			</div>

			<div
				role="log"
				aria-live="polite"
				className="absolute top-[-4svh] left-[calc(100%+3vw)] w-[30vw] portrait:top-[calc(100%+4svh)] portrait:left-[-11vw] portrait:w-[84vw] flex flex-col items-start gap-[2svh] portrait:gap-[1.5svh] pointer-events-none"
			>
				<p
					key={fact}
					className={`${LABEL} text-[2.8svh] portrait:text-[1.9svh] text-left ${talking && fact > 0 ? "hang-in" : ""}`}
					style={{ ...hang(talking, 500), zIndex: 3 }}
				>
					<Strings />
					{FACTS[fact]}
				</p>
				<div
					className="flex gap-[1.5vw] portrait:gap-[3vw]"
					style={{ zIndex: 2 }}
				>
					<button
						onClick={say}
						tabIndex={talking ? undefined : -1}
						disabled={!talking}
						className={`${BUTTON} text-[2.6svh] portrait:text-[1.9svh] pointer-events-auto`}
						style={hang(talking, 800)}
					>
						<Strings />
						Another fact {"->"}
					</button>
					<button
						onClick={onBye}
						tabIndex={talking ? undefined : -1}
						disabled={!talking}
						className={`${BUTTON} text-[2.6svh] portrait:text-[1.9svh] pointer-events-auto`}
						style={hang(talking, 950)}
					>
						<Strings />
						Bye, bird!
					</button>
				</div>
			</div>
		</div>
	);
}
