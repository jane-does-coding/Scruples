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
import { ITEMS } from "@/lib/shop";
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

type Speaker = "daphne" | "zhenya";
type Line = { by: Speaker; text: string; choices?: string[] };

const HATE = [
	{
		text: "ugly lol",
		place: { left: "71%", top: "3svh" },
		phone: { left: "62%", top: "3svh" },
	},
	{
		text: "my little brother draws better",
		place: { left: "89%", top: "8svh" },
		phone: { left: "82%", top: "8svh" },
	},
	{
		text: "why would you even post this",
		place: { left: "71%", top: "16svh" },
		phone: { left: "62%", top: "14svh" },
	},
	{
		text: "just use the Magic Button",
		place: { left: "89%", top: "22svh" },
		phone: { left: "82%", top: "19svh" },
	},
	{
		text: "0 likes. embarrassing",
		place: { left: "71%", top: "31svh" },
		phone: { left: "62%", top: "25svh" },
	},
	{
		text: "stop drawing",
		place: { left: "88%", top: "37svh" },
		phone: { left: "82%", top: "30svh" },
	},
];

const KIND = [
	"It's my first one, and I made it!",
	"I had fun drawing it.",
	"I'll get better every time.",
];

const LINES: Line[] = [
	{ by: "daphne", text: "Shh! You found my secret room." },
	{ by: "daphne", text: "These are my saved posts on Insta." },
	{ by: "zhenya", text: "Woah... They all have thousands of likes." },
	{
		by: "zhenya",
		text: "And they're all so good. I'm just a beginner. Mine will never look like that.",
	},
	{
		by: "daphne",
		text: "Every artist you love was a beginner once. You're comparing your first drawing to their thousandth.",
	},
	{ by: "daphne", text: "Did you ever post one of yours?" },
	{ by: "zhenya", text: "Once. This is what people said." },
	{
		by: "daphne",
		text: "Strangers type things online they'd never say to your face.",
	},
	{
		by: "zhenya",
		text: "And now I hear them every time I pick up a pencil.",
	},
	{
		by: "daphne",
		text: "Those words say more about them than about your art. Click them to cut them loose.",
	},
	{
		by: "daphne",
		text: "There. Now - what do YOU think of your drawing?",
		choices: KIND,
	},
	{ by: "zhenya", text: "" },
	{
		by: "daphne",
		text: "A feed only shows someone's best drawing. Never the hundred wobbly ones before it.",
	},
	{
		by: "daphne",
		text: "And likes only count who saw it. Not how good it is, and not what it's worth.",
	},
	{
		by: "daphne",
		text: "So be the comment you wish you'd got. Click the posts to send some love!",
	},
	{
		by: "daphne",
		text: "And always say who made it. Click a post to visit the artist!",
	},
	{
		by: "zhenya",
		text: "Maybe I'll post again. Not for the likes - because I made it.",
	},
];
const HATE_FROM = 6;
const CUT_AT = 9;
const KIND_AT = 10;
const LOVE_AT = 14;
const LAST = LINES.length - 1;

const showsPosts = (line: number) => (line >= 1 && line <= 4) || line >= 12;
const showsDrawing = (line: number) => line >= 5 && line <= 11;

const hang = (
	shown: boolean,
	{ delay = 0, ms = 800, easing = LABEL_DROP, from = "-120svh" } = {},
): CSSProperties => ({
	visibility: shown ? "visible" : "hidden",
	transition: `transform ${ms}ms ${easing} ${shown ? delay : 0}ms, visibility 0ms linear ${shown ? 0 : ms}ms`,
	transform: shown ? "translateY(0)" : `translateY(${from})`,
});

export default function KeyholeStory() {
	const { curtainsOpen, goTo, myDrawing } = useStage();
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
	const [picks, setPicks] = useState<string[]>([]);
	const [cut, setCut] = useState<number[]>([]);
	const [loved, setLoved] = useState<number[]>([]);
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
		const sceneChange =
			showsPosts(next) !== showsPosts(line) ||
			showsDrawing(next) !== showsDrawing(line);
		setTalking(false);
		setLine(next);
		later(SWAP_MS + (sceneChange ? 900 : 0), () => setTalking(true));
		if (next === 1) later(1100, wow.playWow);
		if (next === 3) {
			wow.playWowReverse();
			later(1100, frown.playFrown);
		}
		if (next === KIND_AT + 1) later(500, wow.playWow);
		if (next === KIND_AT + 2) wow.playWowReverse();
		if (next === LAST) later(SWAP_MS, wow.playWow);
	};
	const next = () => {
		if (!nextUp) return;
		sound.click();
		goToLine(line + 1);
	};
	const choose = (text: string) => {
		if (!choicesUp) return;
		sound.click();
		setPicks((p) => [...p, text]);
		goToLine(line + 1);
	};
	const cutLoose = (i: number) => {
		if (line !== CUT_AT || cut.includes(i)) return;
		sound.click();
		const now = [...cut, i];
		setCut(now);
		if (now.length < HATE.length) return;
		later(700, frown.playFrownReverse);
		later(1100, () => goToLine(KIND_AT));
	};
	const love = (i: number) => {
		if (line !== LOVE_AT || loved.includes(i)) return;
		sound.click();
		const now = [...loved, i];
		setLoved(now);
		if (now.length < POSTS.length) return;
		later(500, () => {
			sound.chime();
			hehe.playHehe();
		});
		later(1300, () => goToLine(LOVE_AT + 1));
		later(3800, hehe.playHeheReverse);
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
	const nextUp =
		talking &&
		!locked &&
		!choices &&
		line < LAST &&
		line !== LOVE_AT &&
		line !== CUT_AT;
	const hateUp = shown && !locked && line >= HATE_FROM && line <= CUT_AT;
	const postsUp = shown && !locked && showsPosts(line);
	const drawingUp = shown && !locked && showsDrawing(line);
	const linksOn = line > LOVE_AT;
	const closeUp = shown && (locked || (line === LAST && talking));
	const speech: Line = locked
		? {
				by: "daphne",
				text: "The little door is locked. Maybe there's a key somewhere...",
			}
		: line === KIND_AT + 1
			? { by: "zhenya", text: picks[0] ?? "" }
			: current;
	const yourDrawing = myDrawing ?? ITEMS["daphne-drawing"].image;

	return (
		<div className="h-full relative">
			<h1 className="sr-only">Behind the keyhole</h1>
			<p role="status" aria-live="polite" className="sr-only">
				{talking ? speech.text : ""}
			</p>

			<Zhenya
				src={zhenyaSrc}
				className="h-svh absolute top-[-28svh] left-[3%] portrait:h-[40svh] portrait:top-[-9svh] portrait:left-[14%] translate-x-[-50%] max-w-none test-shadow-darker z-4"
				style={hang(shown, { ms: 900, easing: DOLL_DROP })}
				alt="Zhenya, a marionette doll on strings"
			/>
			<div
				className="absolute top-[-28svh] left-[30%] h-svh portrait:h-[40svh] portrait:top-[-9svh] portrait:left-[38%] translate-x-[-50%] scale-x-[-1] z-4"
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
				className="absolute top-[2svh] left-[77%] portrait:left-[74%] portrait:top-[3svh] translate-x-[-50%] h-[40svh] portrait:h-[22svh] z-5 test-shadow-darker"
				style={hang(drawingUp, { delay: 300, ms: 900, easing: DOLL_DROP })}
			>
				<Strings inset="22%" />
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={yourDrawing}
					className="relative h-full w-auto max-w-none"
					alt={
						myDrawing
							? "Zhenya's drawing, in its frame"
							: "The drawing Daphne gave Zhenya, in its frame"
					}
				/>
			</div>

			<div
				className="absolute inset-0 pointer-events-none"
				style={hang(postsUp, { delay: 300, ms: 1000, easing: DOLL_DROP })}
			>
				<div className="absolute top-[-25svh] right-0 h-svh w-[43.5svh] portrait:top-[-20svh] portrait:right-[3vw] portrait:w-[21.75svh] test-shadow-darker">
					<Strings inset="2vw" place="h-full top-0" />
				</div>
				<div className="absolute top-[-25svh] right-0 portrait:top-[-20svh] portrait:right-[3vw] flex flex-col marquee-up hover-pause test-shadow-darker pointer-events-auto">
					{[0, 1].map((copy) => (
						<div
							key={copy}
							className="flex flex-col gap-[4svh] pb-[4svh]"
							aria-hidden={copy === 1}
						>
							{POSTS.map((post, i) => {
								const isLoved = loved.includes(i);
								const canLove = line === LOVE_AT && !isLoved;
								const focusable = copy === 0 && postsUp;
								const body = (
									<>
										{/* eslint-disable-next-line @next/next/no-img-element */}
										<img
											src={post.src}
											className="h-[60svh] portrait:h-[30svh] w-auto max-w-none"
											alt={`Art by ${post.by}, posted on Instagram`}
											draggable={false}
										/>
										{isLoved && (
											// eslint-disable-next-line @next/next/no-img-element
											<img
												src={asset("/imgs/daphne/heart.webp")}
												className="absolute right-[4%] bottom-[14%] h-[22%] w-auto max-w-none note-pop drop-shadow-md drop-shadow-black/40"
												alt=""
											/>
										)}
									</>
								);
								return linksOn ? (
									<a
										key={post.src}
										href={post.href}
										target="_blank"
										rel="noopener noreferrer"
										aria-label={`Visit ${post.by} on Instagram`}
										tabIndex={focusable ? undefined : -1}
										className="relative block"
									>
										{body}
									</a>
								) : (
									<button
										key={post.src}
										onClick={() => love(i)}
										disabled={!canLove}
										aria-label={
											isLoved
												? `You sent ${post.by} some love`
												: `Send ${post.by} some love`
										}
										tabIndex={focusable && canLove ? undefined : -1}
										className="relative block disabled:cursor-default"
									>
										{body}
									</button>
								);
							})}
						</div>
					))}
				</div>
			</div>

			{HATE.map((comment, i) => {
				const gone = cut.includes(i);
				const cuttable = line === CUT_AT && !gone;
				return (
					<button
						key={comment.text}
						onClick={() => cutLoose(i)}
						disabled={!cuttable}
						tabIndex={cuttable ? undefined : -1}
						aria-label={cuttable ? `Cut loose: ${comment.text}` : comment.text}
						aria-hidden={!hateUp || gone}
						className={`${(cuttable ? BUTTON : LABEL).replace("relative ", "")} absolute translate-x-[-50%] w-max max-w-[11vw] portrait:max-w-[30vw] text-[2.4svh] portrait:text-[1.5svh] disabled:cursor-default`}
						style={{
							...(portrait ? comment.phone : comment.place),
							zIndex: 8,
							...(gone
								? {
										transition:
											"transform 900ms cubic-bezier(0.5, 0, 0.75, 0), visibility 0ms linear 900ms",
										transform: `translateY(120svh) rotate(${i % 2 ? 14 : -14}deg)`,
										visibility: "hidden",
									}
								: hang(hateUp, { delay: 500 + i * 220 })),
						}}
					>
						{!gone && <Strings />}
						{comment.text}
					</button>
				);
			})}

			<div className="absolute top-[8svh] portrait:top-[33svh] left-[52%] portrait:left-[27%] translate-x-[-50%] w-[16vw] portrait:w-[50vw] flex flex-col items-center gap-[2.5svh] portrait:gap-[1.5svh] z-9">
				<p
					key={`${locked}-${line}`}
					aria-hidden
					className={`${LABEL} text-[3svh] portrait:text-[1.9svh]`}
					style={hang(talking)}
				>
					<Strings />
					{speech.text}
				</p>
				<div className="flex flex-col items-center gap-[1.2svh] portrait:gap-[1svh]">
					{(choices ?? ["Next ->"]).map((text, i) => {
						const up = choices ? choicesUp : nextUp;
						return (
							<button
								key={`${line}-${text}`}
								onClick={() => (choices ? choose(text) : next())}
								disabled={!up}
								tabIndex={up ? undefined : -1}
								aria-hidden={!up}
								className={`${BUTTON} w-max max-w-full text-[2.6svh] portrait:text-[1.7svh]`}
								style={hang(up, { delay: 350 + i * 150 })}
							>
								<Strings />
								{text}
							</button>
						);
					})}
				</div>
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
