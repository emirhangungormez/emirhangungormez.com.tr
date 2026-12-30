// YouTube kanallarının herkese açık akışından son videoları döndürür (API anahtarı gerekmez).
// ?channel=han23 (varsayılan) veya ?channel=emirhan (@EmirhanBinAbdusselam).
const CHANNELS = {
    han23: "https://www.youtube.com/feeds/videos.xml?channel_id=UCmysXM43kCKUU0_fTw_uoUQ",
    emirhan: "https://www.youtube.com/feeds/videos.xml?channel_id=UCBhSlXvVMAtVSFzYEidNmaw",
};
const TTL = 1800;

const pick = (s, tag) => (s.match(new RegExp("<" + tag + "[^>]*>([^<]*)</" + tag + ">")) || [])[1] || "";
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export function parseFeed(xml, limit = 3) {
    return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].slice(0, limit).map((m) => ({
        id: pick(m[1], "yt:videoId"),
        title: decode(pick(m[1], "title")),
        date: pick(m[1], "published").slice(0, 10),
    })).filter((v) => /^[\w-]{11}$/.test(v.id));
}

export async function onRequestGet(ctx) {
    const url = new URL(ctx.request.url);
    const ch = url.searchParams.get("channel") === "emirhan" ? "emirhan" : "han23";
    const feedUrl = CHANNELS[ch];
    const cache = caches.default;
    const key = new Request(new URL("/api/videos?channel=" + ch, url.origin).toString());
    const hit = await cache.match(key);
    if (hit) return hit;
    try {
        const r = await fetch(feedUrl, { cf: { cacheTtl: TTL } });
        if (!r.ok) throw new Error("feed " + r.status);
        const list = parseFeed(await r.text());
        if (!list.length) throw new Error("empty");
        const res = new Response(JSON.stringify(list), {
            headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=" + TTL },
        });
        ctx.waitUntil(cache.put(key, res.clone()));
        return res;
    } catch (e) {
        return new Response("[]", { status: 502, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
    }
}
