import { useEffect, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

type PresenceStatus = "loading" | "ready" | "unavailable";

type OnlinePresence = {
	count: number | null;
	status: PresenceStatus;
};

const storageKey = "follow-our-badminton:presence-key";
let fallbackKey: string | undefined;

const createKey = () => {
	if (typeof crypto !== "undefined" && "randomUUID" in crypto)
		return crypto.randomUUID();
	return `tab-${Math.random().toString(36).slice(2)}-${Date.now()}`;
};

const getTabKey = () => {
	try {
		const existing = window.sessionStorage.getItem(storageKey);
		if (existing) return existing;
		const next = createKey();
		window.sessionStorage.setItem(storageKey, next);
		return next;
	} catch {
		fallbackKey ??= createKey();
		return fallbackKey;
	}
};

const getPresenceCount = (channel: RealtimeChannel) =>
	Object.keys(channel.presenceState()).length;

export function useOnlinePresence(): OnlinePresence {
	const [presence, setPresence] = useState<OnlinePresence>({
		count: null,
		status: "loading",
	});

	useEffect(() => {
		const client = supabase;
		if (!client) {
			setPresence({ count: null, status: "unavailable" });
			return;
		}

		let disposed = false;
		const channel = client.channel("public-site-presence", {
			config: { presence: { key: getTabKey() } },
		});
		const setUnavailable = () => {
			if (!disposed) setPresence({ count: null, status: "unavailable" });
		};
		const updateCount = () => {
			if (!disposed)
				setPresence({ count: getPresenceCount(channel), status: "ready" });
		};

		channel
			.on("presence", { event: "sync" }, updateCount)
			.on("presence", { event: "join" }, updateCount)
			.on("presence", { event: "leave" }, updateCount)
			.subscribe(async (status) => {
				if (disposed) return;
				if (status === "SUBSCRIBED") {
					try {
						const result = await channel.track({
							online_at: new Date().toISOString(),
						});
						if (disposed) return;
						if (result === "ok") updateCount();
						else setUnavailable();
					} catch {
						setUnavailable();
					}
				} else if (
					status === "CHANNEL_ERROR" ||
					status === "TIMED_OUT" ||
					status === "CLOSED"
				) {
					setUnavailable();
				}
			});

		return () => {
			disposed = true;
			void channel.untrack();
			void client.removeChannel(channel);
		};
	}, []);

	return presence;
}
