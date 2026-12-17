"use client";

import { useState, useEffect } from "react";

export default function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div>
      <div className="font-mono text-title-1-semibold tabular-nums text-text-primary">{now ? now.toLocaleTimeString() : "--:--:--"}</div>
      <div className="text-body-2-regular text-text-secondary">
        {now ? now.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) : "Loading..."}
      </div>
    </div>
  );
}
