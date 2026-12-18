"use client";
import { useEffect, useState } from "react";
import { searchPlants } from "@/lib/api";

export function usePlantSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    const t = setTimeout(async () => {
      setLoading(true);
      setError("");
      try {
        const r = await searchPlants(query.trim());
        if (alive) setResults(r);
      } catch (e) {
        if (alive) { setError(e.message); setResults([]); }
      }
      if (alive) setLoading(false);
    }, 350);
    return () => { alive = false; clearTimeout(t); };
  }, [query]);

  return { query, setQuery, results, loading, error };
}