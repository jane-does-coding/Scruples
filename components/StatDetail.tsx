"use client";

import { useEffect, useState } from "react";
import { useStage } from "@/components/Stage";
import type { StatKey } from "@/components/useStats";
import { loadCompetitor } from "@/lib/competitor";
import { useDrawings } from "@/lib/drawings";
import { STORY_PAGES } from "@/lib/pages";
import { formatPlaytime, loadPlaytime } from "@/lib/playtime";
import { SECRETS, loadSecrets, type Secret } from "@/lib/secrets";
import { HATS, ITEMS, STARTING_MONEY, type HatId } from "@/lib/shop";

const TITLES: Record<StatKey, string> = {
	items: "Items collected",
	money: "Your money",
	hats: "Hats unlocked",
	drawings: "Drawings made",
	pages: "Pages visited",
	competition: "The art competition",
	time: "Time at the theatre",
	secrets: "Secrets found",
	gallery: "The gallery",
};

const HAT_FROM: Record<HatId, string> = {
	sailor: "from SpongeBob SquarePants",
	devil: "from Star vs. the Forces of Evil",
	crown: "from Adventure Time",
	cap: "from Gravity Falls",
};

const SECRET_NAMES: Record<Secret, string> = {
	bird: "The bird by the souvenir shop",
	key: "The key under the carpet",
	keyhole: "The little keyhole",
	carpet: "The corner of the carpet",
	book: "Money in the pink book",
	poster: "The Sunbeam poster",
	photo: "The photo by the lamp",
};

const CELL =
	"relative bg-white border-[0.2svh] border-black p-[0.8svh] flex flex-col items-center justify-center gap-[0.6svh] text-center";
const NAME = "text-[1.6svh] portrait:text-[1.1svh] leading-tight";
const NOTE = "text-[2svh] portrait:text-[1.4svh] text-black/70";

const Empty = ({ children }: { children: string }) => (
	<p className={`${NOTE} text-center py-[2svh]`}>{children}</p>
);

export default function StatDetail({ view }: { view: StatKey }) {
	const { owned, money, ledger, reached } = useStage();
	const drawings = useDrawings().filter((d) => !d.id.startsWith("sample"));
	const [saved, setSaved] = useState<{
		seconds: number;
		secrets: Secret[];
		entry?: "magic" | "yours";
	}>({ seconds: 0, secrets: [] });
	useEffect(() => {
		const timer = setTimeout(
			() =>
				setSaved({
					seconds: loadPlaytime(),
					secrets: loadSecrets(),
					entry: loadCompetitor().entry,
				}),
			0,
		);
		return () => clearTimeout(timer);
	}, [view]);

	if (view === "items") {
		const items = owned.filter((item) => item !== "hats");
		if (!items.length) return <Empty>Nothing collected yet.</Empty>;
		return (
			<ul className="grid grid-cols-4 portrait:grid-cols-3 gap-[1svh]">
				{items.map((item) => (
					<li key={item} className={CELL}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={ITEMS[item].image}
							className="h-[9svh] portrait:h-[6svh] w-auto max-w-full object-contain"
							alt=""
						/>
						<span className={NAME}>{ITEMS[item].name}</span>
					</li>
				))}
			</ul>
		);
	}

	if (view === "money") {
		const rows = [
			{ text: "You started with", amount: STARTING_MONEY },
			...ledger,
		];
		const counted = rows.reduce((sum, row) => sum + row.amount, 0);
		if (counted !== money)
			rows.push({ text: "Earlier changes", amount: money - counted });
		return (
			<ul className="flex flex-col gap-[0.8svh] text-[2svh] portrait:text-[1.4svh]">
				{rows.map((row, i) => (
					<li
						key={i}
						className="flex justify-between gap-[2vw] border-b-[0.15svh] border-black/20 pb-[0.5svh]"
					>
						<span>{row.text}</span>
						<span className={row.amount < 0 ? "text-black/60" : ""}>
							{row.amount < 0 ? "-" : "+"}${Math.abs(row.amount)}
						</span>
					</li>
				))}
				<li className="flex justify-between gap-[2vw] pt-[0.5svh] text-[2.4svh] portrait:text-[1.6svh]">
					<span>Now</span>
					<span>${money}</span>
				</li>
			</ul>
		);
	}

	if (view === "hats") {
		const unlocked = owned.includes("hats");
		return (
			<ul className="grid grid-cols-4 portrait:grid-cols-2 gap-[1svh]">
				{(Object.keys(HATS) as HatId[]).map((id) => (
					<li key={id} className={CELL}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={HATS[id].image}
							className="h-[9svh] portrait:h-[6svh] w-auto max-w-full object-contain"
							style={
								unlocked ? undefined : { filter: "brightness(0)", opacity: 0.2 }
							}
							alt=""
						/>
						<span className={NAME}>{unlocked ? HATS[id].name : "???"}</span>
						{unlocked && (
							<span className={`${NAME} text-black/60`}>{HAT_FROM[id]}</span>
						)}
					</li>
				))}
			</ul>
		);
	}

	if (view === "drawings") {
		if (!drawings.length) return <Empty>No drawings yet.</Empty>;
		return (
			<ul className="grid grid-cols-3 portrait:grid-cols-2 gap-[1svh]">
				{drawings.map((drawing) => (
					<li key={drawing.id} className={CELL}>
						{/* eslint-disable-next-line @next/next/no-img-element */}
						<img
							src={drawing.image}
							className="w-full h-auto"
							alt={`A drawing by ${drawing.by.toLowerCase()}`}
						/>
					</li>
				))}
			</ul>
		);
	}

	if (view === "pages") {
		const secretPage = saved.secrets.includes("keyhole");
		return (
			<ul className="flex flex-col gap-[0.6svh] text-[2svh] portrait:text-[1.4svh]">
				{STORY_PAGES.map((page, i) => (
					<li key={page.href} className="flex justify-between gap-[2vw]">
						<span className={i < reached ? "" : "text-black/40"}>
							{i + 1}. {page.title}
						</span>
						<span className={i < reached ? "" : "text-black/40"}>
							{i < reached ? "visited" : "not yet"}
						</span>
					</li>
				))}
				<li className="flex justify-between gap-[2vw] pt-[0.6svh] border-t-[0.15svh] border-black/20">
					<span className={secretPage ? "" : "text-black/40"}>
						{secretPage ? "Behind the keyhole" : "??? - a secret page"}
					</span>
					<span className={secretPage ? "" : "text-black/40"}>
						{secretPage ? "found" : "???"}
					</span>
				</li>
			</ul>
		);
	}

	if (view === "competition") {
		const award =
			saved.entry === "magic"
				? {
						image: ITEMS.prize.image,
						text: "1st place - but the Magic Button made that painting, not you.",
					}
				: saved.entry === "yours"
					? {
							image: ITEMS["honorable-mention"].image,
							text: "An honorable mention, for a drawing you made yourself.",
						}
					: null;
		if (!award) return <Empty>You didn&apos;t enter a painting.</Empty>;
		return (
			<div className="flex flex-col items-center gap-[1.5svh]">
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={award.image}
					className="h-[22svh] portrait:h-[14svh] w-auto"
					alt=""
				/>
				<p className={`${NOTE} text-center`}>{award.text}</p>
			</div>
		);
	}

	if (view === "time") {
		return (
			<p className="text-center text-[6svh] portrait:text-[3.5svh] py-[3svh]">
				{formatPlaytime(saved.seconds)}
			</p>
		);
	}

	if (view === "secrets") {
		return (
			<ul className="flex flex-col gap-[0.8svh] text-[2svh] portrait:text-[1.4svh]">
				{SECRETS.map((secret) =>
					saved.secrets.includes(secret) ? (
						<li key={secret}>- {SECRET_NAMES[secret]}</li>
					) : (
						<li
							key={secret}
							aria-label="A secret you haven't found yet"
							className="text-black/40 tracking-[0.3em]"
						>
							- {"?".repeat((SECRET_NAMES[secret].length % 6) + 6)}
						</li>
					),
				)}
				<li className={`${NOTE} pt-[0.6svh]`}>
					{saved.secrets.length} of {SECRETS.length} found
				</li>
			</ul>
		);
	}

	return null;
}

export const statTitle = (view: StatKey) => TITLES[view];
