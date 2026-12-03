"use client";

import { useState } from "react";
import { Check, Link2, Share2 } from "lucide-react";
import { fmt } from "@/lib/i18n";
import { useLocale } from "@/components/i18n/LocaleProvider";

const icon = "size-4";

const Facebook = () => (
  <svg viewBox="0 0 24 24" className={icon} fill="currentColor" aria-hidden="true">
    <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
  </svg>
);
const XLogo = () => (
  <svg viewBox="0 0 24 24" className={icon} fill="currentColor" aria-hidden="true">
    <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.2-8.3L1.9 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
  </svg>
);
const WhatsApp = () => (
  <svg viewBox="0 0 24 24" className={icon} fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.4z" />
  </svg>
);
const LinkedIn = () => (
  <svg viewBox="0 0 24 24" className={icon} fill="currentColor" aria-hidden="true">
    <path d="M6.9 8.8H3.6V20h3.3V8.8zM5.2 3.5a1.9 1.9 0 1 0 0 3.9 1.9 1.9 0 0 0 0-3.9zM20.4 13.6c0-3-1.6-4.9-4.2-4.9-1.6 0-2.6.9-3 1.6V8.8H10V20h3.3v-5.6c0-1.5.3-2.9 2.1-2.9 1.8 0 1.8 1.7 1.8 3V20h3.3v-6.4z" />
  </svg>
);

const NETWORKS = [
  { name: "Facebook", Icon: Facebook, url: (u) => `https://www.facebook.com/sharer/sharer.php?u=${u}` },
  { name: "X", Icon: XLogo, url: (u, t) => `https://twitter.com/intent/tweet?url=${u}&text=${t}` },
  { name: "WhatsApp", Icon: WhatsApp, url: (u, t) => `https://wa.me/?text=${t}%20${u}` },
  { name: "LinkedIn", Icon: LinkedIn, url: (u) => `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
];

const btn =
  "size-9 items-center justify-center rounded-full border border-rule text-muted transition hover:border-ink hover:text-ink";

export default function ShareButtons({ title }) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);

  // The URL is read at click time, so server and browser render the same buttons.
  const open = (network) => {
    const u = encodeURIComponent(window.location.href);
    const t = encodeURIComponent(title);
    window.open(network.url(u, t), "_blank", "noopener,noreferrer,width=640,height=560");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url: window.location.href });
    } catch {}
  };

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={nativeShare} className={`${btn} inline-flex sm:hidden`} aria-label={t.article.share}>
        <Share2 className={icon} />
      </button>
      {NETWORKS.map((n) => (
        <button
          key={n.name}
          type="button"
          onClick={() => open(n)}
          className={`${btn} hidden sm:inline-flex`}
          aria-label={fmt(t.article.shareOn, { network: n.name })}
          title={fmt(t.article.shareOn, { network: n.name })}
        >
          <n.Icon />
        </button>
      ))}
      <button type="button" onClick={copy} className={`${btn} inline-flex`} aria-label={t.article.copyLink} title={t.article.copyLink}>
        {copied ? <Check className={`${icon} text-green-600`} /> : <Link2 className={icon} />}
      </button>
      <span role="status" className="sr-only">
        {copied ? t.article.linkCopied : ""}
      </span>
    </div>
  );
}
