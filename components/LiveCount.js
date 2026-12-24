"use client";
import { useEffect } from "react";
import { startLive, useLive, LIVE_FROM } from "../lib/live";

// In the footer of every page, so it also keeps this tab counted.
export default function LiveCount() {
  useEffect(startLive, []);
  const n = useLive();
  return n >= LIVE_FROM && <span className="live">{n.toLocaleString("en-IN")} studying now</span>;
}
