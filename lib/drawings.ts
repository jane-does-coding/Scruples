import { useEffect, useState } from "react";
import { asset } from "@/lib/asset";

export type Drawing = {
	id: string;
	image: string;
	madeAt: number;
	by: string;
	cloudId?: string;
};

const STORAGE_KEY = "scruples-drawings";
const MAX_KEPT = 30;
const CHANGE_EVENT = "scruples-drawings-changed";
const NO_NAME = "A visitor";

export const SAMPLE_DRAWINGS: Drawing[] = [
	{
		id: "sample-daphne",
		image: asset("/imgs/art/drawing-smile.webp"),
		madeAt: 0,
		by: "Daphne",
	},
	{
		id: "sample-magic-button",
		image: asset("/imgs/art/drawing-lilies.webp"),
		madeAt: 0,
		by: "The Magic Button",
	},
];

export const loadDrawings = (): Drawing[] => {
	try {
		const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
		if (Array.isArray(saved)) return saved;
	} catch {}
	return [];
};

export const saveDrawing = (image: string, by = NO_NAME) => {
	const drawing: Drawing = {
		id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
		image,
		madeAt: Date.now(),
		by,
	};
	let all = [drawing, ...loadDrawings()].slice(0, MAX_KEPT);
	while (all.length) {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
			break;
		} catch {
			all = all.slice(0, -1);
		}
	}
	window.dispatchEvent(new Event(CHANGE_EVENT));
	shareDrawing(drawing.id, image);
};

const shareDrawing = async (id: string, image: string) => {
	try {
		const res = await fetch("/api/drawings", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ image }),
		});
		if (!res.ok) return;
		const { id: cloudId } = await res.json();
		const all = loadDrawings().map((d) =>
			d.id === id ? { ...d, cloudId } : d,
		);
		localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
		window.dispatchEvent(new Event(CHANGE_EVENT));
	} catch {}
};

export const useDrawings = () => {
	const [drawings, setDrawings] = useState<Drawing[]>([]);
	useEffect(() => {
		const update = () => setDrawings([...loadDrawings(), ...SAMPLE_DRAWINGS]);
		const timer = setTimeout(update, 0);
		window.addEventListener(CHANGE_EVENT, update);
		window.addEventListener("storage", update);
		return () => {
			clearTimeout(timer);
			window.removeEventListener(CHANGE_EVENT, update);
			window.removeEventListener("storage", update);
		};
	}, []);
	return drawings;
};

export const useGalleryDrawings = () => {
	const mine = useDrawings();
	const [shared, setShared] = useState<Drawing[]>([]);
	useEffect(() => {
		let live = true;
		fetch("/api/drawings")
			.then((res) => (res.ok ? res.json() : { drawings: [] }))
			.then((data: { drawings?: Drawing[] }) => {
				if (live) setShared(data.drawings ?? []);
			})
			.catch(() => {});
		return () => {
			live = false;
		};
	}, []);
	const sharedIds = new Set(shared.map((d) => d.id));
	const local = mine.filter(
		(d) =>
			!d.id.startsWith("sample") && !(d.cloudId && sharedIds.has(d.cloudId)),
	);
	return [...local, ...shared, ...SAMPLE_DRAWINGS];
};
