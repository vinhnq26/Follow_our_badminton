const appPaths = new Set([
	"/",
	"/history",
	"/admin",
	"/admin/login",
	"/admin/overview",
	"/admin/matches",
	"/admin/members",
	"/admin/reports",
]);

export const normalizePath = (path: string) => path.replace(/\/+$/, "") || "/";

export const isKnownPath = (path: string) => appPaths.has(normalizePath(path));
