import { NextResponse } from "next/server";

/**
 * Скільки людей зараз на сайті. Кожна відкрита вкладка раз на HEARTBEAT_MS надсилає свій
 * випадковий id. Хто не озивався довше за TTL_MS, того вже немає.
 * Ні IP, ні інших даних не зберігаємо: лише випадковий id і час.
 *
 * Сховище: Upstash Redis через REST, якщо задано змінні середовища (на Vercel так і треба,
 * бо там кожен запит може обробити інший екземпляр). Без них лічильник живе в пам'яті
 * процесу: працює локально й на звичайному сервері з `next start`.
 */

export const dynamic = "force-dynamic";

const TTL_MS = 90_000;
const KEY = "online";
const ID_PATTERN = /^[a-z0-9-]{8,40}$/i;

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;

const memory = new Map<string, number>();

async function touchRedis(id: string, leave: boolean): Promise<number> {
  const now = Date.now();
  const commands = [leave ? ["ZREM", KEY, id] : ["ZADD", KEY, String(now), id], ["ZREMRANGEBYSCORE", KEY, "-inf", String(now - TTL_MS)], ["ZCARD", KEY], ["EXPIRE", KEY, "3600"]];
  const response = await fetch(`${REDIS_URL}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${REDIS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Upstash ${response.status}`);
  const results = (await response.json()) as { result?: unknown }[];
  return Number(results[2]?.result ?? 0);
}

function touchMemory(id: string, leave: boolean): number {
  const now = Date.now();
  if (leave) memory.delete(id);
  else memory.set(id, now);
  for (const [key, seen] of memory) if (now - seen > TTL_MS) memory.delete(key);
  return memory.size;
}

export async function POST(request: Request) {
  let body: { id?: unknown; leave?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  const id = typeof body.id === "string" && ID_PATTERN.test(body.id) ? body.id : null;
  if (!id) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const leave = body.leave === true;

  try {
    const count = REDIS_URL && REDIS_TOKEN ? await touchRedis(id, leave) : touchMemory(id, leave);
    return NextResponse.json({ count }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "store unavailable" }, { status: 503 });
  }
}
