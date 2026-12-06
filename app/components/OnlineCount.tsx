"use client";

import { useEffect, useState } from "react";

/** Як часто вкладка каже «я тут». Сервер забуває тих, хто мовчить довше за 90 с */
const HEARTBEAT_MS = 30_000;
const ID_KEY = "onlineId";

/** Випадковий id вкладки: кожна вкладка — окремий відвідувач, тож sessionStorage */
const tabId = () => {
  let id = sessionStorage.getItem(ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    sessionStorage.setItem(ID_KEY, id);
  }
  return id;
};

/** Кружечок угорі праворуч: скільки людей зараз на сайті, разом із тобою */
export default function OnlineCount() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const id = tabId();
    let alive = true;

    const ping = async () => {
      try {
        const response = await fetch("/api/online", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as { count?: number };
        if (alive && typeof data.count === "number") setCount(Math.max(1, data.count));
      } catch {
        // Немає мережі: лишаємо останнє число
      }
    };

    ping();
    const timer = window.setInterval(ping, HEARTBEAT_MS);
    // Повернулися на вкладку — одразу оновити, бо фонові таймери браузер пригальмовує
    const handleVisible = () => {
      if (document.visibilityState === "visible") ping();
    };
    // Закрили вкладку — попрощатися, щоб число зменшилось одразу, а не за 90 с
    const handleLeave = () => navigator.sendBeacon("/api/online", new Blob([JSON.stringify({ id, leave: true })], { type: "application/json" }));

    document.addEventListener("visibilitychange", handleVisible);
    window.addEventListener("pagehide", handleLeave);
    return () => {
      alive = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", handleVisible);
      window.removeEventListener("pagehide", handleLeave);
    };
  }, []);

  if (count === null) return null;

  const label = `Зараз на сайті: ${count}`;
  return (
    <span role="img" aria-label={label} title={count === 1 ? "Зараз на сайті лише ти" : label} className="flex h-9 items-center gap-1 rounded-full bg-white px-3 text-sm font-black text-slate-800 shadow-md">
      <span aria-hidden="true">👥</span>
      <span aria-hidden="true">{count}</span>
    </span>
  );
}
