import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  const letters = parts.map((part) => part[0] ?? "").join("");
  return letters.toUpperCase() || "?";
}

export function formatTimestamp(value: Date | string, timeZone?: string) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
  }).format(date);
}

const FALLBACK_NEXT_PATH = "/w";

/**
 * Keep a `?next=` value on this app.
 *
 * URL parsing drops tabs and newlines and reads a backslash as a slash, so
 * `/\evil.com` and `/<tab>/evil.com` both resolve to the protocol-relative
 * `//evil.com`. Strip those characters before deciding.
 */
export function safeNextPath(value: string | undefined) {
  if (!value) return FALLBACK_NEXT_PATH;
  const path = value.replace(/[\u0000-\u001f\u007f]/g, "");
  if (!path.startsWith("/")) return FALLBACK_NEXT_PATH;
  if (path.startsWith("//") || path.startsWith("/\\")) return FALLBACK_NEXT_PATH;
  return path;
}

export function signInPath(next: string) {
  return `/sign-in?next=${encodeURIComponent(next)}`;
}
