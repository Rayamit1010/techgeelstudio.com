"use client";

import "./MetaMeasurement.css";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { isStudioWebsiteHost } from "@/lib/meta-pixel-binding";
import {
  allowMetaQuery, createMetaPageViewTracker, metaPublicPath, readMetaConsent, writeMetaConsent, type MetaConsent,
} from "@/lib/meta-measurement";

type Pixel = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  push?: Pixel;
  loaded?: boolean;
  version?: string;
};
const pixelWindow = () => window as Window & { fbq?: Pixel; _fbq?: Pixel };
let initialized = false;

function activatePixel(pixelId: string) {
  const w = pixelWindow();
  if (!w.fbq) {
    const queue: unknown[][] = [];
    const pixel: Pixel = (...args) => pixel.callMethod ? pixel.callMethod(...args) : void queue.push(args);
    pixel.queue = queue;
    pixel.push = pixel;
    pixel.loaded = true;
    pixel.version = "2.0";
    w.fbq = pixel;
    w._fbq = pixel;
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.append(script);
  }
  w.fbq("consent", "grant");
  if (!initialized) {
    w.fbq("set", "autoConfig", false, pixelId);
    w.fbq("init", pixelId);
    initialized = true;
  }
}

export default function MetaMeasurement({ pixelId }: { pixelId: string }) {
  const path = usePathname() ?? "";
  const visiblePath = metaPublicPath(path);
  const [choice, setChoice] = useState<MetaConsent | undefined>(undefined);
  const [preferences, setPreferences] = useState(false);
  const dispatch = useRef(createMetaPageViewTracker());

  useEffect(() => {
    const sync = () => setChoice(readMetaConsent());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    const enabled = isStudioWebsiteHost(window.location.hostname)
      && choice === "yes" && Boolean(visiblePath) && allowMetaQuery(window.location.search);
    if (enabled) activatePixel(pixelId);
    else if (initialized) pixelWindow().fbq?.("consent", "revoke");
    dispatch.current(path, enabled, () => pixelWindow().fbq?.("trackSingle", pixelId, "PageView"));
  }, [choice, path, pixelId, visiblePath]);

  if (choice === undefined || !isStudioWebsiteHost(window.location.hostname)
      || (!visiblePath && !/^\/privacy-policy\/?$/.test(path))) return null;
  const pick = (value: "yes" | "no") => {
    writeMetaConsent(value);
    setChoice(readMetaConsent());
    setPreferences(false);
  };

  if (choice !== null && !preferences) {
    return <button type="button" className="tgs-meta-preferences" onClick={() => setPreferences(true)}>Meta privacy settings</button>;
  }

  return (
    <aside aria-label="Meta measurement preferences" className="tgs-meta-choice">
      <strong>Optional ad measurement</strong>
      <p>Allow TechGeekStudio to measure ad results with Meta. You can decline and still use every form.</p>
      <a href="/privacy-policy/">Privacy policy</a>
      <div className="tgs-meta-choice-actions">
        <button type="button" onClick={() => pick("no")}>Decline</button>
        <button type="button" onClick={() => pick("yes")}>Allow Meta measurement</button>
      </div>
    </aside>
  );
}
