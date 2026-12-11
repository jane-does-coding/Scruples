import { useEffect, useState } from "react";
import { asset } from "@/lib/asset";

export const LIGHT_FADE = "opacity 700ms ease";
export const DARKNESS: Record<RoomKey, number> = {
	none: 0.3,
	stars: 0.17,
	lamp: 0,
	all: 0,
};
export const ROOM_IMGS = {
	none: asset("/imgs/stage/room-no-lights.webp"),
	lamp: asset("/imgs/stage/room-lamp.webp"),
	stars: asset("/imgs/stage/room-fairy.webp"),
	all: asset("/imgs/stage/room-all-lights.webp"),
};
export type RoomKey = keyof typeof ROOM_IMGS;

export const ROOM_W = 1000;
export const ROOM_H = (1000 * 1710) / 2711;
const WALL_TOP = (x: number) => 18 + 0.2237 * x;
const WALL_BOTTOM = (x: number) => 467 + 0.422 * (590 - x);
const onWall = (x: number, t: number) =>
	[x, WALL_TOP(x) + t * (WALL_BOTTOM(x) - WALL_TOP(x))] as const;

const quadMatrix = (
	w: number,
	h: number,
	[[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: (readonly [number, number])[],
) => {
	const dx1 = x1 - x2;
	const dx2 = x3 - x2;
	const dx3 = x0 - x1 + x2 - x3;
	const dy1 = y1 - y2;
	const dy2 = y3 - y2;
	const dy3 = y0 - y1 + y2 - y3;
	const den = dx1 * dy2 - dx2 * dy1;
	const g = (dx3 * dy2 - dx2 * dy3) / den;
	const h2 = (dx1 * dy3 - dx3 * dy1) / den;
	const a = x1 - x0 + g * x1;
	const b = x3 - x0 + h2 * x3;
	const d = y1 - y0 + g * y1;
	const e = y3 - y0 + h2 * y3;
	return `matrix3d(${[
		a / w,
		d / w,
		0,
		g / w,
		b / h,
		e / h,
		0,
		h2 / h,
		0,
		0,
		1,
		0,
		x0,
		y0,
		0,
		1,
	].join(",")})`;
};

const FOCAL = 367;
const CENTER_X = 500;
const CORNER_X = 590;
const VP_X = 1081;
const WALL_REAL_H = (WALL_BOTTOM(CORNER_X) - WALL_TOP(CORNER_X)) / FOCAL;
const DIR_Z = 1 / Math.hypot(1, (VP_X - CENTER_X) / FOCAL);
const DIR_X = ((VP_X - CENTER_X) / FOCAL) * DIR_Z;
const depth = (x: number) => {
	const q = (x - CENTER_X) / FOCAL;
	return (q - (CORNER_X - CENTER_X) / FOCAL) / (DIR_X - q * DIR_Z);
};

export const CELL_W = 300;
export const CELL_H = Math.round((CELL_W * 762) / 705);
export const CELL_GAP = 12;
export const GRID_W = CELL_W * 3 + CELL_GAP * 2;
export const GRID_H = 1170;
const xAtDepth = (d: number) =>
	CENTER_X +
	(FOCAL * ((CORNER_X - CENTER_X) / FOCAL + DIR_X * d)) / (1 + DIR_Z * d);
const GRID_SCALE = 0.85;
const placeGrid = (x1: number, x2: number, t1: number) => {
	const width = depth(x2) - depth(x1);
	const middle = (depth(x1) + depth(x2)) / 2;
	const span = ((GRID_H / GRID_W) * width) / WALL_REAL_H;
	const left = xAtDepth(middle - (width * GRID_SCALE) / 2);
	const right = xAtDepth(middle + (width * GRID_SCALE) / 2);
	const top = t1 + (span * (1 - GRID_SCALE)) / 2;
	const bottom = top + span * GRID_SCALE;
	return quadMatrix(GRID_W, GRID_H, [
		onWall(left, top),
		onWall(right, top),
		onWall(right, bottom),
		onWall(left, bottom),
	]);
};
export const GRID_PLACE = {
	wide: placeGrid(311, 567, -0.003),
	tall: placeGrid(474, 590, 0.06),
};

const ROOM_LIFT = 0.02;

export const useRoomScale = () => {
	const [size, setSize] = useState({ w: 1, h: 1 });
	useEffect(() => {
		const measure = () =>
			setSize({ w: window.innerWidth, h: window.innerHeight });
		measure();
		window.addEventListener("resize", measure);
		return () => window.removeEventListener("resize", measure);
	}, []);
	const lift = size.h * ROOM_LIFT;
	const h = size.h + lift * 2;
	const k = Math.max(size.w / ROOM_W, h / ROOM_H);
	return {
		k,
		left: (size.w - ROOM_W * k) / 2,
		top: -lift * 2 + (h - ROOM_H * k) / 2,
	};
};

export const ART_SHADOW = "drop-shadow-[6px_8px_3px_rgba(0,0,0,0.35)]";

export const PAINTINGS: {
	name: string;
	alt: string;
	rows?: number;
	cols?: number;
}[] = [
	{ name: "tall-scream", alt: "The Scream by Edvard Munch", rows: 2 },
	{ name: "daphne", alt: "Daphne's drawing of a smiley face on an easel" },
	{ name: "mine", alt: "" },
	{
		name: "wide-starry-night",
		alt: "The Starry Night by Vincent van Gogh",
		cols: 2,
	},
	{ name: "square-water-lilies", alt: "The Water Lily Pond by Claude Monet" },
	{
		name: "square-pearl",
		alt: "Girl with a Pearl Earring by Johannes Vermeer",
	},
	{ name: "square-mona-lisa", alt: "Mona Lisa by Leonardo da Vinci" },
];

export type LightId = "lamp" | "stars";
export const LIGHTS: {
	id: LightId;
	on: string;
	off: string;
	box: { x: number; y: number; w: number; h: number };
	shape: string;
}[] = [
	{
		id: "lamp",
		on: "Turn the lamp on",
		off: "Turn the lamp off",
		box: { x: 632, y: 282, w: 84, h: 150 },
		shape:
			"M20 2 C27.4 -1.1 56.6 -1.1 64 2 C71.4 5.1 70.5 17.6 73 24 C75.5 30.4 80.9 43.4 82 48 C83.1 52.6 83.8 55.6 81 57 C78.2 58.4 64.7 54.5 62 58 C59.3 61.5 62.6 78.1 62 82 C61.4 85.9 59.3 86.0 58 86 C56.7 86.0 53.7 85.4 53 82 C52.3 78.6 53.3 63.8 53 62 C52.7 60.2 51.8 66.8 51 69 C50.2 71.2 47.6 72.5 47 78 C46.4 83.5 46.2 103.4 47 108 C47.8 112.6 52.0 108.9 53 111 C54.0 113.1 52.3 120.5 54 123 C55.7 125.5 63.3 126.2 65 129 C66.7 131.8 67.4 140.3 66 143 C64.6 145.7 60.3 147.3 55 148 C49.7 148.7 33.5 148.7 28 148 C22.5 147.3 17.5 145.7 16 143 C14.5 140.3 15.2 131.8 17 129 C18.8 126.2 27.2 125.5 29 123 C30.8 120.5 29.0 113.1 30 111 C31.0 108.9 35.2 112.6 36 108 C36.8 103.4 36.6 83.3 36 78 C35.4 72.7 33.0 72.1 32 70 C31.0 67.9 29.3 64.7 29 63 C28.7 61.3 33.5 58.8 30 58 C26.5 57.2 7.9 58.4 4 57 C0.1 55.6 1.0 52.6 2 48 C3.0 43.4 8.5 30.4 11 24 C13.5 17.6 12.6 5.1 20 2 Z",
	},
	{
		id: "stars",
		on: "Turn the star lights on",
		off: "Turn the star lights off",
		box: { x: 581, y: 4, w: 425, h: 186 },
		shape:
			"M4 139 C9.9 137.5 32.8 144.6 44 145 C55.2 145.4 73.5 144.4 84 142 C94.5 139.6 110.2 132.5 119 128 C127.8 123.5 140.3 115.6 147 110 C153.7 104.4 159.7 89.7 167 88 C174.3 86.3 188.9 95.6 199 98 C209.1 100.4 227.8 104.2 239 105 C250.2 105.8 267.8 105.5 279 104 C290.2 102.5 308.5 97.9 319 94 C329.5 90.1 344.9 82.0 354 76 C363.1 70.0 377.0 58.0 384 51 C391.0 44.0 399.4 32.9 404 26 C408.6 19.1 414.3 0.6 417 2 C419.7 3.4 423.4 27.6 423 36 C422.6 44.4 417.6 54.7 414 62 C410.4 69.3 402.6 81.6 397 88 C391.4 94.4 382.1 102.7 374 108 C365.9 113.3 349.5 121.8 339 126 C328.5 130.2 310.2 135.3 299 138 C287.8 140.7 269.4 144.2 259 145 C248.6 145.8 233.7 145.1 225 144 C216.3 142.9 206.2 135.9 197 137 C187.8 138.1 169.5 147.2 159 152 C148.5 156.8 132.2 166.8 122 171 C111.8 175.2 96.1 180.2 86 182 C75.9 183.8 58.8 184.0 50 184 C41.2 184.0 29.0 183.4 23 182 C17.0 180.6 9.9 177.6 7 174 C4.1 170.4 2.4 160.9 2 156 C1.6 151.1 -1.9 140.5 4 139 Z",
	},
];

export type Prop = {
	rest: string;
	moving?: string;
	reveal?: boolean;
	moved: string;
	ms: number;
	label: string;
	box: { x: number; y: number; w: number; h: number };
	shape: string;
};
export const PHOTO: Prop = {
	rest: asset("/imgs/stage/table-photo.webp"),
	moving: asset("/imgs/stage/table-photo-falling.webp"),
	moved: asset("/imgs/stage/table-photo-fallen.webp"),
	ms: 13 * 70,
	label: "Knock over the photo on the table",
	box: { x: 708, y: 393, w: 42, h: 45 },
	shape: "M10 2 L39 6 L37 42 L2 39 Z",
};
export const CARPET: Prop = {
	rest: asset("/imgs/stage/carpet.webp"),
	moving: asset("/imgs/stage/carpet-unfold-6.webp"),
	moved: asset("/imgs/stage/carpet-unfolded.webp"),
	ms: 6 * 80,
	label: "Lift the corner of the carpet",
	box: { x: 528, y: 506, w: 147, h: 42 },
	shape: "M57 4 L143 25 L66 38 L5 25 Z",
};
export type PropState = {
	stage: "rest" | "moving" | "moved";
	play: string | null;
};
export const AT_REST: PropState = { stage: "rest", play: null };

export const PINK_BOOK = {
	box: { x: 809, y: 304, w: 22, h: 64 },
	shape: "M2 7 C2 0 20 0 20 7 L21 62 L1 62 Z",
};

export const POSTER = {
	box: { x: 597, y: 174, w: 62, h: 105 },
	shape: "M-2 10.4 L60.6 -2 L63.2 99.3 L-0.9 106.6 Z",
};
