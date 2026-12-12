import { defineConfig } from "cf/config";

export default defineConfig({
	accountId: "599228840df452ef6b4df93a2b67c0ee",
	worker: {
		name: "alg0-dev",
		compatibilityDate: "2026-11-03",
		workersDev: true,
		previewUrls: true,
		assets: {
			htmlHandling: "auto-trailing-slash",
			notFoundHandling: "404-page",
		},
		domains: [
			"alg0.dev",
			"www.alg0.dev",
		],
	},
});
