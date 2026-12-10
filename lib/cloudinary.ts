import { createHash } from "node:crypto";

const TAG = "scruples-gallery";
const FOLDER = "scruples";

const config = () => {
	const cloud = process.env.CLOUDINARY_CLOUD_NAME;
	const key = process.env.CLOUDINARY_API_KEY;
	const secret = process.env.CLOUDINARY_API_SECRET;
	return cloud && key && secret ? { cloud, key, secret } : null;
};

export const cloudinaryReady = () => config() !== null;

export type SharedDrawing = {
	id: string;
	image: string;
	madeAt: number;
	by: string;
};

const sign = (params: Record<string, string>, secret: string) =>
	createHash("sha1")
		.update(
			Object.keys(params)
				.sort()
				.map((key) => `${key}=${params[key]}`)
				.join("&") + secret,
		)
		.digest("hex");

const contextValue = (text: string) => text.replace(/([=|])/g, "\\$1");

const optimized = (url: string) =>
	url.replace("/image/upload/", "/image/upload/f_auto,q_auto,w_900/");

export async function uploadDrawing(image: string, by: string) {
	const c = config();
	if (!c) throw new Error("Cloudinary is not configured");
	const params = {
		context: `by=${contextValue(by)}`,
		folder: FOLDER,
		tags: TAG,
		timestamp: String(Math.floor(Date.now() / 1000)),
	};
	const body = new FormData();
	body.set("file", image);
	body.set("api_key", c.key);
	body.set("signature", sign(params, c.secret));
	for (const [key, value] of Object.entries(params)) body.set(key, value);
	const res = await fetch(
		`https://api.cloudinary.com/v1_1/${c.cloud}/image/upload`,
		{ method: "POST", body },
	);
	if (!res.ok) throw new Error(`Upload failed: ${res.status}`);
	const data = await res.json();
	return {
		id: data.public_id as string,
		image: optimized(data.secure_url as string),
	};
}

export async function listDrawings(): Promise<SharedDrawing[]> {
	const c = config();
	if (!c) return [];
	const res = await fetch(
		`https://api.cloudinary.com/v1_1/${c.cloud}/resources/search`,
		{
			method: "POST",
			headers: {
				Authorization: `Basic ${Buffer.from(`${c.key}:${c.secret}`).toString("base64")}`,
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				expression: `tags=${TAG}`,
				sort_by: [{ created_at: "desc" }],
				max_results: 100,
				with_field: ["context"],
			}),
			cache: "no-store",
		},
	);
	if (!res.ok) return [];
	const data = await res.json();
	return (data.resources ?? []).map(
		(r: {
			public_id: string;
			secure_url: string;
			created_at: string;
			context?: { by?: string; custom?: { by?: string } };
		}) => ({
			id: r.public_id,
			image: optimized(r.secure_url),
			madeAt: Date.parse(r.created_at) || 0,
			by: r.context?.by ?? r.context?.custom?.by ?? "A visitor",
		}),
	);
}
