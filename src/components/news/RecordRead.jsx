"use client";

import { useEffect } from "react";
import { recordRead } from "@/lib/use-history";

/** Adds the story being read to this browser's "Recently read" list. Renders nothing. */
export default function RecordRead({ article }) {
  useEffect(() => {
    recordRead(article);
  }, [article]);
  return null;
}
