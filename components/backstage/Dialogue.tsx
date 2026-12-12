import Strings, { LABEL, BUTTON } from "@/components/Strings";

export const SAY = `${LABEL} text-[3svh] portrait:text-[1.9svh] w-max max-w-[26vw] portrait:max-w-[44vw]`;
export const ASK = `${BUTTON} text-[3svh] portrait:text-[1.9svh] w-max max-w-[26vw] portrait:max-w-[44vw]`;

export type Choice = "fine" | "upset";
export type Who = "zhenya" | "daphne";
export type Line = { who: Who; text: string; i: number };

export const CARPET_LINE: { who: Who; text: string } = {
	who: "daphne",
	text: "The backstage?? Woah, that's a cool carpet!",
};

export const REPLY: Record<Choice, { who: Who; text: string }[]> = {
	fine: [
		{ who: "daphne", text: "My drawing is there too!" },
		{
			who: "daphne",
			text: "I don't like it. I never agreed to my art feeding the Magic Button.",
		},
		{ who: "zhenya", text: "...You're right. Nobody asked me either." },
		{
			who: "zhenya",
			text: "If I don't care, it doesn't mean they can take my art without permission.",
		},
	],
	upset: [
		{ who: "daphne", text: "My drawing is there too!" },
		{ who: "daphne", text: "I mean, why do you care?" },
		{
			who: "zhenya",
			text: "Because I never agreed to this, and I don't like it.",
		},
		{
			who: "zhenya",
			text: "Just because it doesn't bother you doesn't mean it won't bother anyone else.",
		},
	],
};

export function Dialogue({
	lines,
	step,
	ready,
	onNext,
}: {
	lines: Line[];
	step: number;
	ready: boolean;
	onNext: () => void;
}) {
	return (
		<>
			{(["zhenya", "daphne"] as const).map((who) => (
				<div
					key={who}
					role="log"
					aria-live="polite"
					className={`fixed portrait:bottom-[20svh] flex flex-col gap-[1.5svh] z-10 pointer-events-none ${who === "zhenya" ? "top-[9svh] left-[3vw] portrait:top-auto portrait:left-[4vw] items-start" : "top-[9svh] right-[3vw] portrait:top-auto portrait:right-[4vw] items-end"}`}
				>
					{lines
						.filter((line) => line.who === who && step > line.i)
						.slice(-2)
						.map(({ text, i }) => (
							<p key={i} className={`${SAY} hang-in`}>
								<Strings inset="1vw" />
								{text}
							</p>
						))}
					{ready && step < lines.length && lines[step - 1]?.who === who && (
						<div key={`next-${step}`} className="hang-in">
							<button onClick={onNext} className={`${ASK} pointer-events-auto`}>
								<Strings inset="1vw" />
								Next {"->"}
							</button>
						</div>
					)}
				</div>
			))}
		</>
	);
}
