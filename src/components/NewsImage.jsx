"use client";

import { useState } from "react";
import { Newspaper } from "lucide-react";

/**
 * Article image with a branded placeholder when a story has no picture or it fails to load.
 * Plain <img>: images come from many publishers' CDNs, and they are already sized for the web.
 */
export default function NewsImage({ src, alt = "", className = "", priority = false }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-rule to-paper text-faint ${className}`}
        aria-hidden="true"
      >
        <Newspaper className="size-8 opacity-60" strokeWidth={1.5} />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`bg-rule object-cover ${className}`}
    />
  );
}
