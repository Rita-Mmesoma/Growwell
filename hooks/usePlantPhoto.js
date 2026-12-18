"use client";
import { useEffect, useState } from "react";
import { getPhoto } from "@/lib/api";

// Uses the database photo if there is one, otherwise looks one up on Wikipedia.
export function usePlantPhoto(existing, botanical, name) {
  const [url, setUrl] = useState(existing || null);
  useEffect(() => {
    if (existing) { setUrl(existing); return; }
    let alive = true;
    const latin = (botanical || "").split(" ").slice(0, 2).join(" ");
    getPhoto(latin || name).then((u) => alive && setUrl(u));
    return () => { alive = false; };
  }, [existing, botanical, name]);
  return url;
}