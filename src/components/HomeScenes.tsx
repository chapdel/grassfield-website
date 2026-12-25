"use client";
import { useEffect } from "react";
import type { Dict, Locale } from "@/i18n";
import { mountCamera } from "@/scenes/camera";
import { mountClocks } from "@/scenes/clocks";
import { mountDay } from "@/scenes/day";
import { mountGestures } from "@/scenes/gestures";
import { mountHero } from "@/scenes/hero";
import { mountOrigin } from "@/scenes/origin";
import { mountTrust } from "@/scenes/trust";

/** Brings the home page's drawings to life. The page reads complete without it. */
export function HomeScenes({ desk, home, lang }: { desk: Dict["desk"]; home: Pick<Dict["home"], "gestures" | "form" | "day" | "trust">; lang: Locale }) {
  useEffect(() => {
    const stop = new AbortController();
    const { signal } = stop;
    mountHero(desk, signal);
    mountGestures(desk, home.gestures, signal);
    mountCamera(desk, home.form, signal);
    mountDay(desk, home.day, signal);
    mountTrust(home.trust, signal);
    mountOrigin(signal);
    mountClocks(lang, signal);
    return () => stop.abort();
  }, [desk, home, lang]);
  return null;
}
