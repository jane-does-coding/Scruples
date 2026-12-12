"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Strings, { LABEL, BUTTON } from "@/components/Strings";
import PopsicleButton from "@/components/PopsicleButton";
import { useStage } from "@/components/Stage";
import useBlinkingDoll, { DAPHNE } from "@/components/useBlinkingDoll";
import useFrownDoll, { ZHENYA_FROWN } from "@/components/useFrownDoll";
import useHeheDoll from "@/components/useHeheDoll";
import usePortrait from "@/components/usePortrait";
import useWowDoll from "@/components/useWowDoll";
import Zhenya from "@/components/Zhenya";
import { asset } from "@/lib/asset";
import { loadSecrets } from "@/lib/secrets";
import * as sound from "@/lib/sound";

const DOLL_DROP = "cubic-bezier(0.34, 1.1, 0.64, 1)";
const LABEL_DROP = "cubic-bezier(0.34, 1.25, 0.64, 1)";
const BACK = "/art-on-social-media";
const SWAP_MS = 450;

const POSTS = [
	{
		src: asset("/imgs/social/insta1.webp"),
		by: "star_birde",
		href: "https://www.instagram.com/p/Ddq5HoOCRNT/",
	},
	{
		src: asset("/imgs/social/insta2.webp"),
		by: "hazymoons__",
		href: "https://www.instagram.com/p/Dcb_GJZt2tD",
	},
	{
		src: asset("/imgs/social/insta3.webp"),
		by: "miralencis",
		href: "https://www.instagram.com/p/DRXYq8PiGAC/",
	},
	{
		src: asset("/imgs/social/insta4.webp"),
		by: "tomfieldart",
		href: "https://www.instagram.com/p/Dd6tuMIEWhr/",
	},
	{
		src: asset("/imgs/social/insta5.webp"),
		by: "prith0523",
		href: "https://www.instagram.com/p/DZLF-KpEytA/",
	},
];

type Line = { text: string[]; choices?: string[] };

const PICKS = [
	{ text: "They are so gorgeous!", mood: "wow" },
	{ text: "Eww, I don't like them.", mood: "frown" },
	{ text: "I wish I could draw like that.", mood: "frown" },
] as const;

const LINES: Line[] = [
	{ text: ["Shh! You found my secret room."] },
	{
		text: [
			"The posts you saw are my saved posts on Instagram.",
			"Aren't they so pretty?",
		],
	},
	{ text: [], choices: PICKS.map((pick) => pick.text) },
	{ text: ["Just remember, you can always be on the other side."] },
	{
		text: [
			"Social media gives you a way to share your art,",
			"which may face criticism.",
		],
	},
	{
		text: [
			"When you share your art with everyone on social media,",
			"you'll meet both negative and positive people.",
		],
	},
	{
		text: [
			"And remember to be the version of you on social media",
			"that you'd like to see in your comment section.",
		],
	},
];
const PICK_AT = 2;
const LAST = LINES.length - 1;

const FEED = {
	zhenya: { desk: "35%", phone: "30%" },
	daphne: { desk: "61%", phone: "70%" },
};

const hang = (
	shown: boolean,
	{ delay = 0, ms = 800, easing = LABEL_DROP, from = "-120svh" } = {},
): CSSProperties => ({
	visibility: shown ? "visible" : "hidden",
	transition: `transform ${ms}ms ${easing} ${shown ? delay : 0}ms, visibility 0ms linear ${shown ? 0 : ms}ms`,
	transform: shown ? "translateY(0)" : `translateY(${from})`,
});

export default function KeyholeStory() {
	const { curtainsOpen, goTo } = useStage();
	const portrait = usePortrait();
	const zhenyaBlink = useBlinkingDoll();
	const daphneBlink = useBlinkingDoll(DAPHNE);
	const wow = useWowDoll();
	const frown = useFrownDoll(ZHENYA_FROWN);
	const hehe = useHeheDoll();
	const zhenyaSrc = frown.src ?? wow.src ?? zhenyaBlink;
	const daphneSrc = hehe.src ?? daphneBlink;

	const [locked, setLocked] = useState(false);
	const [shown, setShown] = useState(false);
	const [line, setLine] = useState(0);
	const [talking, setTalking] = useState(false);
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
		const t = [
			setTimeout(() => setShown(true), 0),
			setTimeout(() => setTalking(true), 1300),
		];
		return () => t.forEach(clearTimeout);
	}, [curtainsOpen]);

	const goToLine = (next: number) => {
		const feedMoves = (next === PICK_AT) !== (line === PICK_AT);
		setTalking(false);
		setLine(next);
		later(SWAP_MS + (feedMoves ? 900 : 0), () => setTalking(true));
		if (next === 1) later(1100, wow.playWow);
		if (next === PICK_AT) wow.playWowReverse();
		if (next === LAST) later(SWAP_MS + 900, hehe.playHehe);
	};
	const next = () => {
		if (!nextUp) return;
		sound.click();
		goToLine(line + 1);
	};
	const choose = (i: number) => {
		if (!choicesUp) return;
		sound.click();
		const mood = PICKS[i].mood;
		if (mood === "wow") wow.playWow();
		else frown.playFrown();
		later(1600, mood === "wow" ? wow.playWowReverse : frown.playFrownReverse);
		goToLine(line + 1);
	};
	const leave = () => {
		if (leaving) return;
		sound.click();
		setLeaving(true);
		setShown(false);
		setTalking(false);
		later(700, () => goTo(BACK));
	};

	const current = LINES[line];
	const choices = locked ? undefined : current.choices;
	const choicesUp = talking && !!choices;
	const daphneTalks = talking && !choices;
	const nextUp = daphneTalks && !locked && line < LAST;
	const postsUp = shown && !locked;
	const feedSide = line === PICK_AT ? FEED.daphne : FEED.zhenya;
	const closeUp = shown && (locked || (line === LAST && talking));
	const speech = locked
		? ["The little door is locked. Maybe there's a key somewhere..."]
		: current.text;

	return (
		<div className="h-full relative">
			<h1 className="sr-only">Behind the keyhole</h1>
			<p role="status" aria-live="polite" className="sr-only">
				{daphneTalks ? speech.join(" ") : ""}
			</p>

			<Zhenya
				src={zhenyaSrc}
				className="h-svh absolute top-[-28svh] left-[7%] portrait:h-[40svh] portrait:top-[-9svh] portrait:left-[20%] translate-x-[-50%] max-w-none test-shadow-darker z-4"
				style={hang(shown, { ms: 900, easing: DOLL_DROP })}
				alt="Zhenya, a marionette doll on strings"
			/>
			<div
				className="absolute top-[-28svh] left-[91%] h-svh portrait:h-[40svh] portrait:top-[-9svh] portrait:left-[80%] translate-x-[-50%] scale-x-[-1] z-4"
				style={hang(shown && !locked, {
					delay: 250,
					ms: 900,
					easing: DOLL_DROP,
				})}
			>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={daphneSrc}
					className="h-full w-auto max-w-none test-shadow-darker"
					alt="Daphne, another marionette doll on strings"
				/>
			</div>

			<div
				className="absolute inset-0 pointer-events-none"
				style={hang(postsUp, { delay: 300, ms: 1000, easing: DOLL_DROP })}
			>
				<div
					className="absolute inset-y-0 translate-x-[-50%] w-[29svh] portrait:w-[16svh]"
					style={{
						left: portrait ? feedSide.phone : feedSide.desk,
						transition: "left 1100ms cubic-bezier(0.65, 0, 0.35, 1)",
					}}
				>
					<div className="absolute inset-x-0 top-[-25svh] h-svh portrait:top-[-69svh] test-shadow-darker">
						<Strings inset="2vw" place="h-full top-0" />
					</div>
					<div className="absolute inset-x-0 top-[-25svh] h-[200svh] portrait:top-[31svh] portrait:h-[69svh] portrait:overflow-hidden portrait:[mask-image:linear-gradient(to_bottom,transparent,black_6svh)]">
						<div className="absolute top-0 inset-x-0 flex flex-col items-center marquee-up hover-pause test-shadow-darker pointer-events-auto">
							{[0, 1].map((copy) => (
								<div
									key={copy}
									className="flex flex-col gap-[3svh] pb-[3svh] portrait:gap-[4svh] portrait:pb-[4svh]"
									aria-hidden={copy === 1}
								>
									{POSTS.map((post) => (
										<a
											key={post.src}
											href={post.href}
											target="_blank"
											rel="noopener noreferrer"
											aria-label={`Visit ${post.by} on Instagram`}
											tabIndex={copy === 0 && postsUp ? undefined : -1}
											className="relative block"
										>
											{/* eslint-disable-next-line @next/next/no-img-element */}
											<img
												src={post.src}
												className="h-[40svh] portrait:h-[22svh] w-auto max-w-none"
												alt={`Art by ${post.by}, posted on Instagram`}
												draggable={false}
											/>
										</a>
									))}
								</div>
							))}
						</div>
					</div>
				</div>
			</div>

			<div className="absolute top-[10svh] portrait:top-[34svh] left-[65%] portrait:left-[74%] translate-x-[-50%] w-[19vw] portrait:w-[44vw] flex flex-col items-center gap-[2.5svh] portrait:gap-[1.5svh] z-9">
				{speech.map((part, i) => (
					<p
						key={`${locked}-${line}-${i}`}
						aria-hidden
						className={`${LABEL} text-[3svh] portrait:text-[1.9svh]`}
						style={hang(daphneTalks, { delay: i * 600 })}
					>
						<Strings />
						{part}
					</p>
				))}
				<button
					key={`next-${line}`}
					onClick={next}
					disabled={!nextUp}
					tabIndex={nextUp ? undefined : -1}
					aria-hidden={!nextUp}
					className={`${BUTTON} w-max max-w-full text-[2.6svh] portrait:text-[1.7svh]`}
					style={hang(nextUp, { delay: 350 + (speech.length - 1) * 600 })}
				>
					<Strings />
					Next {"->"}
				</button>
			</div>

			<div className="absolute top-[10svh] portrait:top-[34svh] left-[31%] portrait:left-[27%] translate-x-[-50%] w-[16vw] portrait:w-[46vw] flex flex-col items-center gap-[1.5svh] portrait:gap-[1svh] z-9">
				{PICKS.map((pick, i) => (
					<button
						key={pick.text}
						onClick={() => choose(i)}
						disabled={!choicesUp}
						tabIndex={choicesUp ? undefined : -1}
						aria-hidden={!choicesUp}
						className={`${BUTTON} w-max max-w-full text-[2.6svh] portrait:text-[1.7svh]`}
						style={hang(choicesUp, { delay: 150 + i * 150 })}
					>
						<Strings />
						{pick.text}
					</button>
				))}
			</div>

			<PopsicleButton
				onClick={leave}
				href={BACK}
				style={{
					...hang(closeUp, {
						delay: 600,
						ms: 900,
						easing: DOLL_DROP,
						from: "100svh",
					}),
					right: "-5vw",
					bottom: "-2svh",
					filter: "drop-shadow(12px 12px 2px #000000a0)",
					zIndex: 12,
				}}
			>
				Close the door
			</PopsicleButton>
		</div>
	);
}
