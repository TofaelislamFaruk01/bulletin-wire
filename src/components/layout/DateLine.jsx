"use client";

import { useNow } from "@/lib/use-now";

const fmt = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Dhaka",
});

export default function DateLine() {
  const now = useNow();
  // Reserve the space on the server, so nothing shifts when the date appears.
  return <span className="inline-block min-w-[14rem]">{now ? fmt.format(now) : " "}</span>;
}
