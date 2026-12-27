"use client";
import { useCallback, useEffect, useState } from "react";
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null); const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => { fn().then((d) => { setData(d); setError(""); }).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, deps);
  useEffect(() => { setLoading(true); run(); }, [run]);
  return { data, loading, error, reload: run };
}
export const toast = (msg: string, kind: "ok" | "err" = "ok") => window.dispatchEvent(new CustomEvent("ck-toast", { detail: { msg, kind } }));
