"use client";

import { useEffect, useRef, useState } from "react";
import Strings, { LABEL, BUTTON } from "@/components/Strings";
import PopsicleButton from "@/components/PopsicleButton";
import { useStage } from "@/components/Stage";
import useBlinkingDoll from "@/components/useBlinkingDoll";
import useFrownDoll, { ZHENYA_FROWN } from "@/components/useFrownDoll";
import Zhenya from "@/components/Zhenya";
import usePortrait from "@/components/usePortrait";
import { asset } from "@/lib/asset";
import { loadSecrets } from "@/lib/secrets";
import * as sound from "@/lib/sound";

const DOLL_DROP = "cubic-bezier(0.34, 1.1, 0.64, 1)";
const LABEL_DROP = "cubic-bezier(0.34, 1.25, 0.64, 1)";
const BACK = "/art-on-social-media";
const COPY_GAP_MS = 1100;

const SMILE = asset("/imgs/art/drawing-smile.webp");
const LILIES = asset("/imgs/art/drawing-lilies.webp");

type Post = {
	by: string;
	image: string;
	likes: number;
	caption: string;
	copy?: boolean;
	signed?: boolean;
	tint?: string;
};

const POSTS: Post[] = [
	{
		by: "noor.draws",
		image: SMILE,
		likes: 3,
		caption: "day 1. I'm going to draw every day. please don't laugh",
	},
	{
		by: "noor.draws",
		image: LILIES,
		likes: 1204,
		caption: "day 730. two whole years! thank you for staying",
	},
	{
		by: "magic.button.art",
		image: LILIES,
		likes: 48200,
		caption: "lilies, noor.draws style, masterpiece, 8k",
		copy: true,
		tint: "saturate(2.2) contrast(1.35) hue-rotate(-12deg)",
	},
	{
		by: "dreamz_generated",
		image: LILIES,
		likes: 61900,
		caption: "made this in 3 seconds lol",
		copy: true,
		tint: "saturate(1.8) contrast(1.5) hue-rotate(40deg) blur(0.4px)",
	},
	{
		by: "prompt.queen",
		image: LILIES,
		likes: 97300,
		caption: "who needs artists anymore",
		copy: true,
		tint: "saturate(2.6) contrast(1.2) hue-rotate(160deg)",
	},
	{
		by: "noor.draws",
		image: LILIES,
		likes: 212,
		caption:
			"day 731. still here, still drawing. if you love my art, tell people it's mine.",
		signed: true,
	},
];

const NOOR = 5;
const COPIES = [2, 3, 4];

const FANS = [
	{ by: "lily.pad", text: "you're the reason I started drawing" },
	{ by: "tomas_sketches", text: "how do you shade like that??" },
];

const KIND_WORDS = [
	"Your art made me pick up a pencil",
	"Thank you for sharing your work",
	"I'll always say it was yours",
];

const NARRATION = [
	["Behind the little door, there's a phone.", "It's still glowing."],
	[
		"It's Noor's. She posted one drawing every day for two years.",
		"Day 1 to day 730. Every artist starts somewhere.",
	],
	[
		"Strangers found her art.",
		"Some of them picked up a pencil for the first time because of her.",
	],
	["Then the copies came.", "Her lilies. Her style. Not her."],
	[
		"Nobody drew them. A Magic Button learned from all 730 of her drawings.",
		"Nobody asked her.",
	],
	["Most people do scroll past.", "The copies have more likes."],
	["Here she is.", "She signs every drawing now. Say something?"],
	[
		"Sharing is how artists find each other.",
		"It shouldn't be how they get copied.",
		"Credit the artist. Share the person, not the copy.",
	],
];

const LOCKED = [
	"The little door is locked.",
	"Maybe there's a key somewhere...",
];

const likesText = (n: number) =>
	n >= 10000
		? `${(n / 1000).toFixed(1)}k likes`
		: `${n.toLocaleString("en-US")} likes`;

const hang = (shown: boolean, delay = 0, ms = 800, easing = LABEL_DROP) => ({
	visibility: shown ? ("visible" as const) : ("hidden" as const),
	transition: `transform ${ms}ms ${easing} ${shown ? delay : 0}ms, visibility 0ms linear ${shown ? 0 : ms}ms`,
	transform: shown ? "translateY(0)" : "translateY(-120svh)",
});

function Heart({ filled }: { filled: boolean }) {
	return (
		<svg viewBox="0 0 24 24" className="h-full w-auto" aria-hidden>
			<path
				d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 3.9 4 7.4 4c2 0 3.6 1.1 4.6 2.7C13 5.1 14.6 4 16.6 4c3.5 0 5.8 3.6 4.6 7.1-1.7 4.8-9.2 9.4-9.2 9.4z"
				fill={filled ? "#e0245e" : "white"}
				stroke="black"
				strokeWidth="1.8"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export default function KeyholeStory() {
	const { curtainsOpen, goTo } = useStage();
	const blinkSrc = useBlinkingDoll();
	const portrait = usePortrait();
	const frown = useFrownDoll(ZHENYA_FROWN);
	const [locked, setLocked] = useState(false);
	const [shown, setShown] = useState(false);
	const [beat, setBeat] = useState(0);
	const [at, setAt] = useState(0);
	const [busy, setBusy] = useState(false);
	const [liked, setLiked] = useState<number[]>([]);
	const [fans, setFans] = useState(0);
	const [said, setSaid] = useState<string | null>(null);
	const [replied, setReplied] = useState(false);
	const [done, setDone] = useState(false);
	const [leaving, setLeaving] = useState(false);

	const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
	const later = (ms: number, fn: () => void) =>
		timers.current.push(setTimeout(fn, ms));
	useEffect(() => () => timers.current.forEach(clearTimeout), []);

	useEffect(() => {
		const timer = setTimeout(() => {
			if (!loadSecrets().includes("keyhole")) setLocked(true);
		}, 0);
		return () => clearTimeout(timer);
	}, []);
	useEffect(() => {
		if (!curtainsOpen) return;
		const timer = setTimeout(() => setShown(true), 0);
		return () => clearTimeout(timer);
	}, [curtainsOpen]);

	const go = (next: number, wait = 700) => {
		sound.click();
		setBusy(true);
		later(wait, () => {
			setBeat(next);
			setBusy(false);
		});
	};

	const scrollToNoor = () => {
		setAt(1);
		go(1);
	};
	const readComments = () => {
		go(2, 300);
		FANS.forEach((_, i) => later(500 + i * 700, () => setFans(i + 1)));
	};
	const keepScrolling = () => {
		sound.click();
		setBusy(true);
		setBeat(3);
		COPIES.forEach((post, i) =>
			later(400 + i * COPY_GAP_MS, () => {
				setAt(post);
				sound.drop();
				if (i === 0) frown.playFrown();
			}),
		);
		later(400 + COPIES.length * COPY_GAP_MS, () => setBusy(false));
	};
	const findNoor = () => {
		sound.click();
		setBusy(true);
		setAt(NOOR);
		frown.playFrownReverse();
		later(900, () => {
			setBeat(6);
			setBusy(false);
		});
	};
	const comment = (text: string) => {
		if (said) return;
		sound.click();
		setSaid(text);
		setLiked((l) => (l.includes(NOOR) ? l : [...l, NOOR]));
		later(1400, () => {
			setReplied(true);
			sound.chime();
		});
		later(2600, () => setBeat(7));
		later(4200, () => setDone(true));
	};
	const like = (i: number) => {
		sound.click();
		setLiked((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]));
	};
	const leave = () => {
		if (leaving) return;
		setLeaving(true);
		setShown(false);
		later(700, () => goTo(BACK));
	};

	const lines = locked ? LOCKED : NARRATION[beat];
	const actions: string[] = locked
		? []
		: beat === 0
			? ["Scroll ->"]
			: beat === 1
				? ["Read the comments"]
				: beat === 2
					? ["Keep scrolling ->"]
					: beat === 3
						? ["Who drew these?"]
						: beat === 4
							? ["Scroll past", "Find Noor"]
							: beat === 5
								? ["Find Noor"]
								: beat === 6 && !said
									? KIND_WORDS
									: [];
	const act = (text: string) => {
		if (text === "Scroll ->") return scrollToNoor();
		if (text === "Read the comments") return readComments();
		if (text === "Keep scrolling ->") return keepScrolling();
		if (text === "Who drew these?") return go(4, 300);
		if (text === "Scroll past") return go(5, 300);
		if (text === "Find Noor") return findNoor();
		comment(text);
	};
	const showActions = shown && !busy && actions.length > 0;
	const showPhone = shown && !locked;

	return (
		<div className="h-full relative">
			<h1 className="sr-only">Behind the keyhole</h1>
			<p role="status" aria-live="polite" className="sr-only">
				{lines.join(" ")}
			</p>

			<Zhenya
				src={frown.src ?? blinkSrc}
				className="h-[97svh] absolute top-[-27svh] left-[-9vw] portrait:h-[50svh] portrait:top-[-9svh] portrait:left-[-18vw] max-w-none test-shadow-darker z-4"
				style={hang(shown, 0, 900, DOLL_DROP)}
				alt="Zhenya, a marionette doll on strings"
			/>

			<div
				className="absolute top-[2svh] left-[14vw] w-[22vw] portrait:top-[1svh] portrait:left-[33vw] portrait:w-[52vw] flex flex-col items-start gap-[2svh] portrait:gap-[1.2svh] z-6"
				aria-hidden
			>
				{lines.map((line, i) => (
					<p
						key={`${locked}-${beat}-${i}`}
						className={`${LABEL} text-[3svh] portrait:text-[1.8svh] ${i ? "self-end text-black/80" : ""} ${shown ? "hang-in" : ""}`}
						style={{
							...hang(shown, 300 + i * 200),
							animationDelay: `${i * 250}ms`,
							zIndex: 3 - i,
						}}
					>
						<Strings />
						{line}
					</p>
				))}
			</div>

			<div className="absolute top-[40svh] left-[14vw] w-[22vw] portrait:top-auto portrait:bottom-[3svh] portrait:left-[2vw] portrait:w-[42vw] flex flex-wrap portrait:flex-col portrait:items-start gap-[1.2vw] portrait:gap-[2vw] z-7">
				{actions.map((text, i) => (
					<button
						key={`${beat}-${text}`}
						onClick={() => act(text)}
						disabled={!showActions}
						tabIndex={showActions ? undefined : -1}
						className={`${BUTTON} text-[2.8svh] portrait:text-[1.7svh]`}
						style={hang(showActions, 200 + i * 150)}
					>
						<Strings />
						{text}
					</button>
				))}
			</div>

			<div
				className="absolute top-[-12svh] left-[37vw] h-[70svh] aspect-[9/17] portrait:top-[22svh] portrait:left-auto portrait:right-[5vw] portrait:h-[44svh] z-5 test-shadow-darker"
				style={hang(showPhone, 500, 1000, DOLL_DROP)}
			>
				<Strings inset="18%" />
				<div className="relative h-full w-full bg-white border-[0.4svh] border-black rounded-[3.5svh] portrait:rounded-[2.4svh] p-[1.2svh] portrait:p-[0.8svh] flex flex-col scribbler">
					<div className="mx-auto mb-[1svh] h-[0.8svh] w-[22%] rounded-full bg-black" />
					<div className="flex items-center justify-between border-b-[0.2svh] border-black/30 pb-[0.8svh] px-[0.6svh] text-[1.8svh] portrait:text-[1.2svh]">
						<span>feed</span>
						<span className="text-black/50">
							{at === 0 ? "" : at >= 2 && at <= 4 ? "trending" : "following"}
						</span>
					</div>
					<div className="relative flex-1 min-h-0 overflow-hidden">
						<div
							className="h-full flex flex-col"
							style={{
								transition: "transform 700ms cubic-bezier(0.65, 0, 0.35, 1)",
								transform: `translateY(${-at * 100}%)`,
							}}
						>
							{POSTS.map((post, i) => {
								const hearted = liked.includes(i);
								const comments = [
									...(i === 1 ? FANS.slice(0, fans) : []),
									...(i === NOOR && said ? [{ by: "you", text: said }] : []),
									...(i === NOOR && replied
										? [
												{
													by: "noor.draws",
													text: "@you this means everything <3",
												},
											]
										: []),
								];
								return (
									<article
										key={i}
										aria-hidden={i !== at}
										className="h-full shrink-0 flex flex-col gap-[0.7svh] portrait:gap-[0.4svh] pt-[1svh] px-[0.4svh] text-[1.75svh] portrait:text-[1.05svh] leading-snug"
									>
										<div className="flex items-center gap-[0.8svh]">
											<span
												className={`h-[3svh] w-[3svh] portrait:h-[2svh] portrait:w-[2svh] rounded-full border-[0.2svh] border-black ${post.copy ? "bg-black/80" : "bg-[#f5d36b]"}`}
											/>
											<span>{post.by}</span>
											{post.copy && (
												<span className="ml-auto text-black/50">AI</span>
											)}
										</div>
										<div
											className={`relative flex-1 min-h-0 flex items-center justify-center border-[0.2svh] border-black/80 bg-[#fbf8f1] overflow-hidden ${post.copy && at === i ? "copy-glitch" : ""}`}
										>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img
												src={post.image}
												alt={
													post.copy
														? "A copy of Noor's lilies made by a Magic Button"
														: post.image === SMILE
															? "Noor's first drawing, a smiley face on an easel"
															: "Noor's drawing of pink lilies"
												}
												className="max-h-full max-w-full object-contain"
												style={post.tint ? { filter: post.tint } : undefined}
												draggable={false}
											/>
											{post.signed && (
												<span className="absolute bottom-[6%] right-[10%] text-[2.2svh] portrait:text-[1.4svh] -rotate-6">
													- Noor
												</span>
											)}
										</div>
										<div className="flex items-center gap-[0.8svh]">
											<button
												onClick={() => like(i)}
												tabIndex={i === at && shown ? undefined : -1}
												aria-pressed={hearted}
												aria-label={`Like ${post.by}'s post`}
												className={`h-[2.8svh] portrait:h-[1.9svh] cursor-pointer transition-transform duration-200 ${hearted ? "scale-115" : "hover:scale-110"}`}
											>
												<Heart filled={hearted} />
											</button>
											<span>{likesText(post.likes + (hearted ? 1 : 0))}</span>
										</div>
										<p>
											<span className="mr-[0.6svh]">{post.by}</span>
											<span className="text-black/70">{post.caption}</span>
										</p>
										{comments.length > 0 && (
											<ul className="flex flex-col gap-[0.4svh] border-t-[0.15svh] border-black/20 pt-[0.5svh] pb-[0.5svh]">
												{comments.map((c) => (
													<li key={c.by + c.text} className="note-pop">
														<span className="mr-[0.6svh]">{c.by}</span>
														<span className="text-black/70">{c.text}</span>
													</li>
												))}
											</ul>
										)}
									</article>
								);
							})}
						</div>
					</div>
				</div>
			</div>

			<PopsicleButton
				onClick={leave}
				href={BACK}
				side={portrait ? "left" : "right"}
				style={{
					...hang(shown && (done || locked), locked ? 600 : 0, 900, DOLL_DROP),
					transform:
						shown && (done || locked) ? "translateY(0)" : "translateY(100svh)",
					...(portrait ? { left: "-5vw" } : { right: "-5vw" }),
					bottom: "-2svh",
					filter: "drop-shadow(12px 12px 2px #000000a0)",
					zIndex: 8,
				}}
			>
				Close the door
			</PopsicleButton>
		</div>
	);
}
