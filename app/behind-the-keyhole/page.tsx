import type { Metadata } from "next";
import KeyholeStory from "@/components/KeyholeStory";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
	...pageMetadata(
		"Behind the keyhole",
		"A secret story about sharing art on social media.",
		"/behind-the-keyhole",
	),
	robots: { index: false },
};

export default function KeyholeRoute() {
	return <KeyholeStory />;
}
