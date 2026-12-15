export type Arg = string | number;
export type Store = { cmd(args: Arg[]): Promise<unknown> };

/** Upstash Redis over its web (REST) interface. Needs no extra package. */
function upstash(url: string, token: string): Store {
  return {
    async cmd(args) {
      const res = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(args), cache: 'no-store' });
      if (!res.ok) throw new Error(`Storage error ${res.status}`);
      const data = (await res.json()) as { result?: unknown; error?: string };
      if (data.error) throw new Error(data.error);
      return data.result ?? null;
    },
  };
}

/** Small in-memory stand-in used only by automated tests. Supports just the commands this feature uses. */
export function memoryStore(now: () => number = Date.now): Store {
  const kv = new Map<string, { v: string; exp?: number }>();
  const lists = new Map<string, string[]>();
  const live = (k: string) => {
    const e = kv.get(k);
    if (e && e.exp !== undefined && e.exp <= now()) { kv.delete(k); return undefined; }
    return e;
  };
  return {
    async cmd(args) {
      const [c, k, a, b, d] = args as string[];
      switch (String(c).toUpperCase()) {
        case 'GET': return live(k)?.v ?? null;
        case 'SET': {
          const opts = args.slice(3).map((x) => String(x).toUpperCase());
          const nx = opts.includes('NX');
          if (nx && live(k)) return null;
          const exIdx = opts.indexOf('EX');
          kv.set(k, { v: String(a), exp: exIdx >= 0 ? now() + Number(args.slice(3)[exIdx + 1]) * 1000 : undefined });
          return 'OK';
        }
        case 'INCR': { const e = live(k); const n = (e ? Number(e.v) : 0) + 1; kv.set(k, { v: String(n), exp: e?.exp }); return n; }
        case 'EXPIRE': { const e = live(k); if (!e) return 0; e.exp = now() + Number(a) * 1000; return 1; }
        case 'LPUSH': { const l = lists.get(k) ?? []; l.unshift(String(a)); lists.set(k, l); return l.length; }
        case 'LTRIM': { const l = lists.get(k) ?? []; lists.set(k, l.slice(Number(a), Number(b) + 1)); return 'OK'; }
        case 'LRANGE': return (lists.get(k) ?? []).slice(Number(a), Number(b) + 1);
        case 'DEL': return kv.delete(k) ? 1 : 0;
        default: throw new Error(`Unsupported command ${String(c)} ${String(d ?? '')}`);
      }
    },
  };
}

let testStore: Store | undefined;

/** The storage to use, or null when the URL Shortener has not been switched on. */
export function getStore(env: Record<string, string | undefined> = process.env): Store | null {
  if (env.SHORTENER_STORE === 'memory' && !env.VERCEL) return (testStore ??= memoryStore());
  const url = env.UPSTASH_REDIS_REST_URL ?? env.KV_REST_API_URL;
  const token = env.UPSTASH_REDIS_REST_TOKEN ?? env.KV_REST_API_TOKEN;
  return url && token ? upstash(url, token) : null;
}
