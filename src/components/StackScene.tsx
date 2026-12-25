"use client";
import { useEffect } from "react";
import { mountStack } from "@/scenes/stack";

export function StackScene(words: { copied: string; selected: string }) {
  const { copied, selected } = words;
  useEffect(() => {
    const stop = new AbortController();
    mountStack({ copied, selected }, stop.signal);
    return () => stop.abort();
  }, [copied, selected]);
  return null;
}
