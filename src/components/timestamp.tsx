"use client";

import { useSyncExternalStore } from "react";

import { formatTimestamp } from "@/lib/utils";

const subscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

/**
 * Render a stored timestamp without a hydration mismatch.
 *
 * The server and the browser rarely share a time zone, so formatting in local
 * time during render makes the server HTML and the first client render differ.
 * Render UTC, which both sides agree on, then re-render in local time once the
 * component is hydrated in the browser.
 */
export function Timestamp({ value }: { value: string }) {
  const hydrated = useSyncExternalStore(subscribe, onClient, onServer);

  return <time dateTime={value}>{formatTimestamp(value, hydrated ? undefined : "UTC")}</time>;
}
