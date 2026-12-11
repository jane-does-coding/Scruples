import {
	ART_SHADOW,
	CELL_GAP,
	CELL_H,
	CELL_W,
	GRID_H,
	GRID_PLACE,
	GRID_W,
	LIGHT_FADE,
	LIGHTS,
	PAINTINGS,
	PHOTO,
	CARPET,
	PINK_BOOK,
	POSTER,
	ROOM_H,
	ROOM_IMGS,
	ROOM_W,
	useRoomScale,
	type LightId,
	type Prop,
	type PropState,
	type RoomKey,
} from "@/components/backstage/room";
import usePortrait from "@/components/usePortrait";
import { asset } from "@/lib/asset";

const PropLayer = ({ prop, state }: { prop: Prop; state: PropState }) => {
	const reveal = prop.reveal;
	return (
		<>
			<img
				src={prop.rest}
				className="absolute inset-0 w-full h-full"
				style={{
					opacity:
						state.stage === "rest" || (reveal && state.stage === "moving")
							? 1
							: 0,
				}}
				alt=""
			/>
			<img
				src={prop.moved}
				className="absolute inset-0 w-full h-full"
				style={{
					opacity:
						state.stage === "moved" || (reveal && state.stage === "moving")
							? 1
							: 0,
					transition: reveal ? `opacity ${prop.ms}ms ease-in-out` : undefined,
				}}
				alt=""
			/>
			{!reveal && state.stage === "moving" && state.play && (
				<img
					key={state.play}
					src={state.play}
					className="absolute inset-0 w-full h-full"
					alt=""
				/>
			)}
		</>
	);
};

const Hotspot = ({
	box,
	shape,
	label,
	pressed,
	onClick,
	hint,
	ants = false,
}: {
	hint: boolean;
	ants?: boolean;
	box: { x: number; y: number; w: number; h: number };
	shape: string;
	label: string;
	pressed?: boolean;
	onClick: () => void;
}) => (
	<button
		onClick={onClick}
		aria-label={label}
		aria-pressed={pressed}
		className="absolute pointer-events-none cursor-pointer"
		style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
	>
		<svg
			className="absolute inset-0 w-full h-full overflow-visible"
			aria-hidden
		>
			<path
				className="lamp-ants"
				d={shape}
				fill="transparent"
				stroke="#000"
				strokeOpacity={ants ? (hint ? 0.75 : 0.1) : 0}
				strokeWidth={hint ? 1.6 : 0.9}
				strokeDasharray="4 3"
				strokeLinejoin="round"
				style={{
					pointerEvents: "fill",
					transition: "stroke-opacity 400ms ease, stroke-width 400ms ease",
				}}
			/>
		</svg>
	</button>
);

export const WallArt = ({
	mine,
	room,
	switchesReady,
	lit,
	onSwitch,
	onPoster,
	hint,
	photo,
	carpet,
	onPhoto,
	onCarpet,
	onBook,
}: {
	mine: string | null;
	room: RoomKey;
	switchesReady: boolean;
	lit: Record<LightId, boolean>;
	onSwitch: (id: LightId) => void;
	onPoster: () => void;
	hint: boolean;
	photo: PropState;
	carpet: PropState;
	onPhoto: () => void;
	onCarpet: () => void;
	onBook: () => void;
}) => {
	const { k, left, top } = useRoomScale();
	const place = GRID_PLACE[usePortrait() ? "tall" : "wide"];
	return (
		<div
			className="absolute origin-top-left pointer-events-none"
			style={{
				left,
				top,
				width: ROOM_W,
				height: ROOM_H,
				transform: `scale(${k})`,
			}}
		>
			{(Object.keys(ROOM_IMGS) as RoomKey[]).map((key) => (
				<img
					key={key}
					src={ROOM_IMGS[key]}
					className="absolute inset-0 w-full h-full"
					style={{
						opacity: key === "none" || key === room ? 1 : 0,
						transition: LIGHT_FADE,
					}}
					alt=""
				/>
			))}
			<PropLayer prop={CARPET} state={carpet} />
			<PropLayer prop={PHOTO} state={photo} />
			<div
				className="absolute left-0 top-0 origin-top-left flex flex-col items-center"
				style={{
					width: GRID_W,
					height: GRID_H,
					transform: place,
					gap: CELL_GAP * 2,
				}}
			>
				<div
					className="grid"
					style={{
						gridTemplateColumns: `repeat(3, ${CELL_W}px)`,
						gridAutoRows: CELL_H,
						gap: CELL_GAP,
					}}
				>
					{PAINTINGS.map(({ name, alt, rows = 1, cols = 1 }) => (
						<img
							key={name}
							src={
								name === "mine"
									? (mine ?? asset("/imgs/art/empty_square_frame.webp"))
									: name === "daphne"
										? asset("/imgs/art/drawing-smile.webp")
										: asset(`/imgs/art/${name}.webp`)
							}
							alt={
								name === "mine"
									? mine
										? "Your drawing"
										: "An empty frame"
									: alt
							}
							className={`w-full h-full object-contain ${ART_SHADOW}`}
							style={{
								gridRow: `span ${rows}`,
								gridColumn: `span ${cols}`,
							}}
						/>
					))}
				</div>
				<svg
					className="w-[90px] h-[100px] overflow-visible"
					viewBox="0 0 120 150"
					aria-hidden
				>
					<path
						d="M62 4 C56 40 66 80 58 132 M30 104 C42 116 52 126 58 136 C66 124 78 112 92 100"
						fill="none"
						stroke="#000"
						strokeWidth="9"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
				<p
					className={`scribbler text-[80px] leading-none bg-white border-[7px] border-black border-dashed px-[32px] py-[16px] mt-[-20px] whitespace-nowrap ${ART_SHADOW}`}
				>
					MAGIC BUTTON
				</p>
			</div>
			{switchesReady && (
				<>
					{LIGHTS.map(({ id, on, off, box, shape }) => (
						<Hotspot
							key={id}
							box={box}
							shape={shape}
							label={lit[id] ? off : on}
							pressed={lit[id]}
							hint={hint}
							ants
							onClick={() => onSwitch(id)}
						/>
					))}
					<Hotspot
						box={POSTER.box}
						shape={POSTER.shape}
						label="Look at the Sunbeam poster"
						hint={hint}
						onClick={onPoster}
					/>
					<Hotspot
						box={PINK_BOOK.box}
						shape={PINK_BOOK.shape}
						label="The pink book"
						hint={hint}
						onClick={onBook}
					/>
					{photo.stage === "rest" && (
						<Hotspot
							box={PHOTO.box}
							shape={PHOTO.shape}
							label={PHOTO.label}
							hint={hint}
							onClick={onPhoto}
						/>
					)}
					{carpet.stage === "rest" && (
						<Hotspot
							box={CARPET.box}
							shape={CARPET.shape}
							label={CARPET.label}
							hint={hint}
							onClick={onCarpet}
						/>
					)}
				</>
			)}
		</div>
	);
};

export const Wall = ({ children }: { children?: React.ReactNode }) => (
	<div className="absolute inset-0 bg-white overflow-hidden [backface-visibility:hidden]">
		<img
			src={asset("/imgs/stage/paper-bg-1920.webp")}
			className="absolute inset-0 w-full h-full object-cover opacity-60"
			alt=""
			aria-hidden
		/>
		{children}
	</div>
);
