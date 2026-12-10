import { cloudinaryReady, listDrawings, uploadDrawing } from "@/lib/cloudinary";

const MAX_BYTES = 2_000_000;
const IMAGE = /^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/;

export async function GET() {
	const drawings = await listDrawings();
	return Response.json(
		{ drawings },
		{
			headers: {
				"Cache-Control": "public, s-maxage=30, stale-while-revalidate=300",
			},
		},
	);
}

export async function POST(request: Request) {
	if (!cloudinaryReady())
		return Response.json({ error: "Not configured" }, { status: 503 });
	const text = await request.text();
	if (text.length > MAX_BYTES)
		return Response.json({ error: "Too big" }, { status: 413 });
	let image = "";
	try {
		image = JSON.parse(text).image;
	} catch {}
	if (typeof image !== "string" || !IMAGE.test(image))
		return Response.json({ error: "Not an image" }, { status: 400 });
	try {
		return Response.json(await uploadDrawing(image, "A visitor"));
	} catch {
		return Response.json({ error: "Upload failed" }, { status: 502 });
	}
}
