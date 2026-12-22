"use client";
import { useEffect, useState } from "react";

/** Visitor-local wall clock; deliberately separate from publication dates. */
export function WorkspaceClock() {
 const [now, setNow] = useState<Date | null>(null);
 useEffect(() => {
  const update = () => setNow(new Date());
  update();
  const interval = window.setInterval(update, 1000);
  document.addEventListener("visibilitychange", update);
  return () => { window.clearInterval(interval); document.removeEventListener("visibilitychange", update); };
 }, []);
 const time = now?.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
 const date = now?.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
 const zone = now ? Intl.DateTimeFormat().resolvedOptions().timeZone : "";
 return <div className="workspace-clock" title={zone ? `Your local time · ${zone}` : "Your local time"}>
  <time dateTime={now?.toISOString()} aria-label={now ? `${time}, ${date}. Your local time, ${zone}` : "Loading local time"}>
   <span className="workspace-clock-time">{time || "—:—"}</span>
   <span className="workspace-clock-divider" aria-hidden="true">·</span>
   <span className="workspace-clock-date">{date || "Local date"}</span>
  </time>
 </div>;
}
