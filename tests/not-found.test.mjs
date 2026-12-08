import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const server = await createServer({
	root: fileURLToPath(new URL("../", import.meta.url)),
	configFile: false,
	envFile: false,
	plugins: [react()],
	server: { middlewareMode: true },
	appType: "custom",
});
after(() => server.close());

const { isKnownPath, normalizePath } = await server.ssrLoadModule("/src/routes.ts");
const { default: NotFoundPage } = await server.ssrLoadModule("/src/NotFoundPage.tsx");

const validPaths = [
	"/",
	"/history",
	"/admin",
	"/admin/login",
	"/admin/overview",
	"/admin/matches",
	"/admin/members",
	"/admin/reports",
];

for (const path of validPaths) {
	test(`preserves existing route ${path} and its trailing slash`, () => {
		assert.equal(isKnownPath(path), true);
		assert.equal(isKnownPath(`${path}/`), true);
		assert.equal(normalizePath(`${path}/`), path);
	});
}

for (const path of ["/not-found", "/missing/nested/page", "/admin/no-such-page", "/administrator", "/history/no-such-match"]) {
	test(`shows 404 for unknown route ${path}`, () => {
		assert.equal(isKnownPath(path), false);
	});
}

test("404 page has an accessible heading and the requested homepage link", () => {
	const html = renderToStaticMarkup(createElement(NotFoundPage));
	assert.match(html, /aria-labelledby="not-found-title"/);
	assert.match(html, /<h1 id="not-found-title">Không tìm thấy trang<\/h1>/);
	assert.match(html, />404<\/p>/);
	assert.match(html, /href="https:\/\/follow-our-badminton\.vercel\.app\/"/);
	assert.match(html, /Quay đầu là bờ/);
});

test("Vercel serves the SPA entry point for direct nested URLs", async () => {
	const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
	assert.deepEqual(config.rewrites, [{ source: "/(.*)", destination: "/index.html" }]);
});
