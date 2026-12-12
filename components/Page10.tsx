import { useEffect, useRef, useState } from "react";
import Strings, { LABEL, BUTTON } from "@/components/Strings";
import { useStage } from "@/components/Stage";
import useBlinkingDoll, { DAPHNE } from "@/components/useBlinkingDoll";
import useFrownDoll, { ZHENYA_FROWN } from "@/components/useFrownDoll";
import useWowDoll from "@/components/useWowDoll";
import usePortrait from "@/components/usePortrait";
import PopsicleButton from "@/components/PopsicleButton";
import PosterViewer from "@/components/PosterViewer";
import Zhenya from "@/components/Zhenya";
import { Wall, WallArt } from "@/components/backstage/WallArt";
import KeyPopup from "@/components/backstage/KeyPopup";
import {
	ASK,
	CARPET_LINE,
	Dialogue,
	REPLY,
	SAY,
	type Choice,
} from "@/components/backstage/Dialogue";
import {
	AT_REST,
	CARPET,
	DARKNESS,
	LIGHT_FADE,
	PHOTO,
	ROOM_IMGS,
	type LightId,
	type Prop,
	type PropState,
	type RoomKey,
} from "@/components/backstage/room";
import { asset } from "@/lib/asset";
import { useDrawings } from "@/lib/drawings";
import * as sound from "@/lib/sound";
import { findSecret } from "@/lib/secrets";

type PageProps = {
	nextPage: () => void;
	previousPage: () => void;
	currentPage: number;
	totalPages: number;
	curtainsOpen: boolean;
};

const LABEL_DROP = "cubic-bezier(0.34, 1.25, 0.64, 1)";
const DOLL_DROP = "cubic-bezier(0.34, 1.1, 0.64, 1)";

const curtainFrames = (name: string, count: number) =>
	Array.from({ length: count }, (_, i) =>
		asset(`/imgs/stage/${name}/${String(i).padStart(2, "0")}.webp`),
	);
const CLOSE_FRAMES = curtainFrames("closing", 10);
const CURTAIN_FRAMES = [...CLOSE_FRAMES, ...curtainFrames("opening", 12)];
const LIFT_MS = 700;
const FRAME_MS = 110;
const CLOSE_MS = (CLOSE_FRAMES.length - 1) * FRAME_MS;
const INSIDE_AT_MS = LIFT_MS + CLOSE_MS + 100;
const OPEN_AT_MS = LIFT_MS + CLOSE_MS + 900;
const OPEN_MS = (CURTAIN_FRAMES.length - CLOSE_FRAMES.length) * FRAME_MS;
const PUSH_AT_MS = OPEN_AT_MS + OPEN_MS + 300;
const PUSH_MS = 3800;
const FADE_MS = 1100;
const PUSH_EASE = "linear";
const VEIL_MS = 450;
const SEEN_KEY = "scruples-backstage-seen";
const PUSH_SCALE = 3.2;
const ARRIVED_MS = PUSH_AT_MS + FADE_MS + 400;

const hang = (shown: boolean, from: "top" | "bottom", delay = 0) => ({
	visibility: shown ? ("visible" as const) : ("hidden" as const),
	transition: `transform 800ms ${LABEL_DROP} ${shown ? delay : 0}ms`,
	transform: shown
		? "translateY(0)"
		: `translateY(${from === "top" ? "-120svh" : "110svh"})`,
});

const away = (
	ever: boolean,
	on: boolean,
	delay = 0,
	from: "top" | "bottom" = "top",
) => ({
	visibility: ever ? ("visible" as const) : ("hidden" as const),
	transition: `transform 800ms ${LABEL_DROP} ${on ? delay : 0}ms`,
	transform: on
		? "translateY(0)"
		: `translateY(${from === "top" ? "-120svh" : "110svh"})`,
});

const WALK_MS = 3500;
const LINE_MS = 900;

const BOOK_KEY = "scruples-book-money";

export default function Page10({ curtainsOpen }: PageProps) {
	const { goTo, myDrawing, give, findMoney, owned, say } = useStage();
	const saved = useDrawings().find((d) => !d.id.startsWith("sample"));
	const mine = myDrawing ?? saved?.image ?? null;
	const blinkSrc = useBlinkingDoll();
	const daphneBlinkSrc = useBlinkingDoll(DAPHNE);
	const wow = useWowDoll();
	const zhenyaFrown = useFrownDoll(ZHENYA_FROWN);
	const daphneFrown = useFrownDoll();
	const zhenyaSrc = wow.src ?? zhenyaFrown.src ?? blinkSrc;
	const daphneSrc = daphneFrown.src ?? daphneBlinkSrc;
	const portrait = usePortrait();
	const [hint, setHint] = useState(false);
	const [phase, setPhase] = useState<"a" | "b" | "c" | null>(null);
	const [aStep, setAStep] = useState(0);
	const [bStep, setBStep] = useState(0);
	const [choice, setChoice] = useState<Choice | null>(null);
	const [daphneIn, setDaphneIn] = useState(false);
	const [walking, setWalking] = useState(false);
	const [cStep, setCStep] = useState(0);
	const [cReady, setCReady] = useState(false);

	const [shown, setShown] = useState(false);
	const [going, setGoing] = useState(false);
	const [closing, setClosing] = useState(false);
	const [inside, setInside] = useState(false);
	const [pushing, setPushing] = useState(false);
	const [frame, setFrame] = useState(-1);
	const [lit, setLit] = useState({ lamp: false, stars: false });
	const [photo, setPhoto] = useState<PropState>(AT_REST);
	const [coolCarpet, setCoolCarpet] = useState(false);
	const [keyFound, setKeyFound] = useState(false);
	const takeKey = () => {
		sound.click();
		findSecret("key");
		give("key");
		later(700, () => setKeyFound(false));
	};
	const [carpet, setCarpet] = useState<PropState>(AT_REST);
	const clips = useRef<Record<string, Blob>>({});
	const played = useRef<string[]>([]);
	const busy = useRef(new Set<string>());
	const [poster, setPoster] = useState(false);
	const roomKey: RoomKey =
		lit.lamp && lit.stars
			? "all"
			: lit.lamp
				? "lamp"
				: lit.stars
					? "stars"
					: "none";
	const [arrived, setArrived] = useState(false);
	const labelsIn = pushing || arrived;

	const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
	const later = (ms: number, fn: () => void) =>
		timers.current.push(setTimeout(fn, ms));
	useEffect(
		() => () => {
			timers.current.forEach(clearTimeout);
			document.documentElement.classList.remove("zoomed-out");
		},
		[],
	);

	useEffect(() => {
		CURTAIN_FRAMES.forEach((src) => (new Image().src = src));
		Object.values(ROOM_IMGS).forEach((src) => (new Image().src = src));
		for (const { rest, moving, moved } of [PHOTO, CARPET]) {
			new Image().src = rest;
			new Image().src = moved;
			if (!moving) continue;
			fetch(moving)
				.then((res) => res.blob())
				.then((blob) => (clips.current[moving] = blob));
		}
		const urls = played.current;
		return () => urls.forEach((url) => URL.revokeObjectURL(url));
	}, []);

	const nudge = (
		prop: Prop,
		state: PropState,
		set: (state: PropState) => void,
	) => {
		const key = prop.moving ?? prop.moved;
		if (state.stage !== "rest" || busy.current.has(key)) return;
		busy.current.add(key);
		sound.click();
		const blob = prop.moving ? clips.current[prop.moving] : undefined;
		const play = blob ? URL.createObjectURL(blob) : (prop.moving ?? prop.moved);
		if (blob) played.current.push(play);
		const ready = new Image();
		ready.src = play;
		ready
			.decode()
			.catch(() => {})
			.then(() => {
				set({ stage: "moving", play: prop.moving ? play : null });
				later(prop.ms, () => set({ stage: "moved", play: null }));
			});
	};

	useEffect(() => {
		if (closing || inside) document.documentElement.classList.add("zoomed-out");
	}, [closing, inside]);

	useEffect(() => {
		if (!curtainsOpen) return;
		const timer = setTimeout(() => setShown(true), 0);
		return () => clearTimeout(timer);
	}, [curtainsOpen]);

	const [veil, setVeil] = useState(false);
	const follow = () => {
		sound.click();
		setGoing(true);
		let seen = false;
		try {
			seen = localStorage.getItem(SEEN_KEY) === "1";
			localStorage.setItem(SEEN_KEY, "1");
		} catch {}
		if (portrait || seen) {
			setVeil(true);
			later(VEIL_MS, () => setInside(true));
			later(VEIL_MS + 150, () => {
				setVeil(false);
				setPushing(true);
			});
			later(VEIL_MS * 2 + 150, () => setArrived(true));
			return;
		}
		setFrame(0);
		later(LIFT_MS, () => {
			setClosing(true);
			sound.whoosh(CLOSE_MS);
		});
		CLOSE_FRAMES.slice(1).forEach((_, i) =>
			later(LIFT_MS + (i + 1) * FRAME_MS, () => setFrame(i + 1)),
		);
		later(INSIDE_AT_MS, () => setInside(true));
		later(OPEN_AT_MS, () => sound.whoosh(OPEN_MS));
		CURTAIN_FRAMES.slice(CLOSE_FRAMES.length).forEach((_, i) =>
			later(OPEN_AT_MS + i * FRAME_MS, () => setFrame(CLOSE_FRAMES.length + i)),
		);
		later(PUSH_AT_MS, () => {
			setPushing(true);
			sound.whoosh(FADE_MS);
		});
		later(PUSH_AT_MS + PUSH_MS, () => setFrame(-1));
		later(ARRIVED_MS, () => setArrived(true));
	};

	const toggle = (id: LightId) => {
		sound.click();
		setLit((l) => ({ ...l, [id]: !l[id] }));
		if (id === "lamp" && !lit.lamp && !phase) startTalk();
	};

	const flashHint = () => {
		sound.click();
		setHint(true);
		later(1600, () => setHint(false));
	};

	const startTalk = () => {
		setPhase("a");
		wow.playWow();
		later(1800, wow.playWowReverse);
		later(2900, () => {
			setAStep(1);
			zhenyaFrown.playFrown();
		});
		later(3900, () => setAStep(2));
		later(4800, () => setAStep(3));
	};

	const next = () => {
		sound.click();
		setPhase("b");
		later(500, () => setBStep(1));
		later(1400, () => setBStep(2));
	};

	const choose = (picked: Choice) => {
		sound.click();
		setCoolCarpet(carpet.stage === "rest");
		setChoice(picked);
		setPhase("c");
		later(600, () => {
			setDaphneIn(true);
			setWalking(true);
		});
		later(600 + WALK_MS, () => {
			setWalking(false);
			daphneFrown.playFrown();
		});
		later(600 + WALK_MS + 300, () => setCStep(1));
		later(600 + WALK_MS + 300 + LINE_MS, () => setCReady(true));
	};

	const nextLine = () => {
		sound.click();
		setCReady(false);
		setCStep(cStep + 1);
		if (choice === "upset" && cStep === 1 + intro)
			daphneFrown.playFrownReverse();
		later(LINE_MS, () => setCReady(true));
	};

	const intro = coolCarpet ? 1 : 0;
	const lines = choice
		? [...(coolCarpet ? [CARPET_LINE] : []), ...REPLY[choice]].map(
				(line, i) => ({ ...line, i }),
			)
		: [];

	return (
		<div className="h-full relative">
			<h1 className="sr-only">Backstage</h1>

			<div
				data-scenery
				className="fixed inset-0 z-5 pointer-events-none"
				style={{ visibility: inside ? "visible" : "hidden" }}
			>
				<Wall>
					<WallArt
						mine={mine}
						room={roomKey}
						switchesReady={arrived}
						lit={lit}
						hint={hint}
						onSwitch={toggle}
						onPoster={() => {
							sound.click();
							findSecret("poster");
							setPoster(true);
						}}
						photo={photo}
						carpet={carpet}
						onPhoto={() => {
							if (photo.stage === "rest") findSecret("photo");
							nudge(PHOTO, photo, setPhoto);
						}}
						onCarpet={() => {
							if (carpet.stage === "rest") {
								findSecret("carpet");
								if (!owned.includes("key"))
									later(CARPET.ms + 300, () => setKeyFound(true));
							}
							nudge(CARPET, carpet, setCarpet);
						}}
						onBook={() => {
							sound.click();
							findSecret("book");
							try {
								if (localStorage.getItem(BOOK_KEY)) return say("Empty book");
								localStorage.setItem(BOOK_KEY, "1");
							} catch {}
							findMoney(20, "tucked inside the pink book");
						}}
					/>
				</Wall>
			</div>

			<Zhenya
				src={zhenyaSrc}
				className="fixed h-svh w-auto max-w-none top-[-4svh] portrait:h-[66svh] portrait:top-[-2svh] translate-x-[-50%] z-9 test-shadow-darker"
				style={{
					left: inside ? (portrait ? "16vw" : "19vw") : "50vw",
					visibility: shown ? "visible" : "hidden",
					transition: `transform 900ms ${DOLL_DROP}`,
					transform: shown ? "translateY(0)" : "translateY(-120svh)",
				}}
				alt="Zhenya, a marionette doll on strings"
			/>

			<button
				onClick={follow}
				disabled={going}
				tabIndex={-1}
				aria-label="Peek at the painting behind the curtain"
				className="fixed top-[30svh] left-[81vw] portrait:top-[36svh] portrait:left-[70vw] h-[44svh] portrait:h-[23svh] z-9 cursor-pointer test-shadow-darker"
				style={{
					...hang(shown && !inside, "top", 500),
					rotate: "5deg",
				}}
			>
				<img
					src={asset("/imgs/art/tall-scream.webp")}
					className="h-full w-auto max-w-none"
					alt=""
				/>
			</button>

			<div
				className="fixed h-svh top-[-4svh] portrait:h-[66svh] portrait:top-[-2svh] translate-x-[-50%] z-9"
				style={{
					visibility: daphneIn ? "visible" : "hidden",
					transition: `left ${WALK_MS}ms cubic-bezier(0.25, 0.1, 0.45, 1)`,
					left: daphneIn ? (portrait ? "80vw" : "86vw") : "160vw",
				}}
			>
				<img
					src={daphneSrc}
					className={`h-full w-auto max-w-none scale-x-[-1] test-shadow-darker ${walking ? "walk-bob" : ""}`}
					alt="Daphne, another marionette doll on strings"
				/>
			</div>

			<div
				aria-hidden
				className="fixed inset-0 z-9 pointer-events-none bg-[#141428]"
				style={{
					visibility: inside ? "visible" : "hidden",
					opacity: DARKNESS[roomKey],
					transition: LIGHT_FADE,
				}}
			/>

			<div
				aria-hidden
				className="fixed w-screen h-svh top-0 left-0 portrait:w-[125vw] portrait:left-[-12.5vw] z-12 pointer-events-none scene-shadow"
				style={{
					visibility: closing && frame >= 0 ? "visible" : "hidden",
					transformOrigin: "50% 45%",
					scale: pushing ? `${PUSH_SCALE}` : "1",
					opacity: pushing ? 0 : 1,
					transition: `scale ${PUSH_MS}ms ${PUSH_EASE}, opacity ${FADE_MS}ms ease-in`,
				}}
			>
				{CURTAIN_FRAMES.map((src, i) => (
					<img
						key={src}
						src={src}
						className="absolute inset-0 w-full h-full max-w-none"
						style={{ visibility: i === frame ? "inherit" : "hidden" }}
						alt=""
					/>
				))}
			</div>

			<div
				aria-hidden
				className="fixed inset-0 z-12 bg-white pointer-events-none"
				style={{
					opacity: veil ? 1 : 0,
					transition: `opacity ${VEIL_MS}ms ease`,
				}}
			>
				<img
					src={asset("/imgs/stage/paper-bg-1280.webp")}
					className="w-full h-full object-cover opacity-60"
					alt=""
				/>
			</div>

			<div className="fixed top-[36svh] portrait:top-[70svh] left-[71vw] portrait:left-[50vw] translate-x-[-50%] w-max max-w-[30vw] portrait:max-w-[60vw] flex flex-col items-center gap-[2svh] z-9 pointer-events-none">
				<p
					className={`${LABEL} text-[3.4svh] portrait:text-[2.3svh] z-2`}
					style={away(shown, shown && !going)}
				>
					<Strings inset="1vw" />
					{"Wait, what's that?"}
				</p>
				<button
					onClick={follow}
					disabled={going}
					className={`${BUTTON} text-[3svh] portrait:text-[2.2svh] z-1 pointer-events-auto`}
					style={away(shown, shown && !going, 300)}
				>
					<Strings inset="1vw" />
					Peek through {"->"}
				</button>
			</div>

			<p
				role="status"
				aria-live="polite"
				className={`fixed top-[4svh] portrait:top-[-10svh] left-[66vw] portrait:left-[70vw] translate-x-[-50%] w-max text-[3.4svh] portrait:text-[2.3svh] z-9 ${LABEL}`}
				style={away(labelsIn, labelsIn && !phase)}
			>
				<Strings inset="1vw" />
				{labelsIn ? "The backstage??" : ""}
			</p>

			<button
				onClick={portrait ? () => toggle("lamp") : flashHint}
				disabled={!labelsIn || !!phase}
				tabIndex={labelsIn && !phase ? undefined : -1}
				className={`!fixed top-[3svh] left-[60vw] portrait:top-[3svh] portrait:left-[50vw] translate-x-[-50%] w-max text-[2.8svh] portrait:text-[2svh] z-9 ${BUTTON}`}
				style={away(labelsIn, labelsIn && !phase, 300)}
			>
				<Strings inset="1vw" />
				{portrait ? "Turn on the lamp" : "Try clicking around"}
			</button>

			<div className="fixed top-[41svh] left-[83.6vw] portrait:top-[12svh] portrait:left-[66vw] translate-x-[-50%] w-max flex flex-col items-center gap-[1.5svh] z-10 pointer-events-none">
				<p
					className={SAY}
					style={away(aStep >= 1, aStep >= 1 && phase === "a")}
				>
					<Strings inset="1vw" />
					Wait...
				</p>
				<p
					className={SAY}
					style={away(aStep >= 2, aStep >= 2 && phase === "a", 0)}
				>
					<Strings inset="1vw" />
					The Magic Button is stealing art!
				</p>
				<button
					onClick={next}
					disabled={aStep < 3 || phase !== "a"}
					tabIndex={aStep >= 3 && phase === "a" ? undefined : -1}
					className={`${ASK} pointer-events-auto`}
					style={away(aStep >= 3, aStep >= 3 && phase === "a")}
				>
					<Strings inset="1vw" />
					Next {"->"}
				</button>
			</div>

			<div className="fixed top-[41svh] left-[83.6vw] portrait:top-[12svh] portrait:left-[66vw] translate-x-[-50%] w-max flex flex-col items-center gap-[1.5svh] z-10 pointer-events-none">
				<p
					className={SAY}
					style={away(bStep >= 1, bStep >= 1 && phase === "b")}
				>
					<Strings inset="1vw" />
					My drawing is there too!
				</p>
				{(["fine", "upset"] as const).map((key, i) => (
					<button
						key={key}
						onClick={() => choose(key)}
						disabled={bStep < 2 || phase !== "b"}
						tabIndex={bStep >= 2 && phase === "b" ? undefined : -1}
						className={`${ASK} pointer-events-auto`}
						style={away(bStep >= 2, bStep >= 2 && phase === "b", i * 200)}
					>
						<Strings inset="1vw" />
						{key === "fine"
							? "I mean, I don't care"
							: "I didn't agree to this!"}
					</button>
				))}
			</div>

			<Dialogue lines={lines} step={cStep} ready={cReady} onNext={nextLine} />

			<PopsicleButton
				onClick={() => goTo("/cutting-the-strings")}
				href="/cutting-the-strings"
				style={{
					...hang(
						cReady && cStep >= lines.length && lines.length > 0,
						"bottom",
					),
					right: "-5vw",
					bottom: "-2svh",
					filter: "drop-shadow(12px 12px 2px #000000a0)",
					zIndex: 20,
				}}
			>
				Continue {"->"}
			</PopsicleButton>

			{poster && <PosterViewer onClose={() => setPoster(false)} />}
			{keyFound && <KeyPopup onTake={takeKey} />}
		</div>
	);
}
