import { useCallback, useEffect, useState } from "react";
import { api } from "./api";

export function useResource<T>(
  path: string | null,
  refresh: number | string = 0,
) {
  const [attempt, setAttempt] = useState(0);
  const reload = useCallback(() => setAttempt((value) => value + 1), []);
  const key = JSON.stringify([path, refresh, attempt]);
  const [state, setState] = useState<{
    key: string;
    data: T | null;
    error: string;
    loading: boolean;
  }>({ key, data: null, error: "", loading: !!path });
  useEffect(() => {
    if (!path) {
      setState({ key, data: null, error: "", loading: false });
      return;
    }
    const controller = new AbortController();
    setState({ key, data: null, error: "", loading: true });
    api<T>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted)
          setState({ key, data, error: "", loading: false });
      })
      .catch((e) => {
        if (!controller.signal.aborted)
          setState({ key, data: null, error: e.message, loading: false });
      });
    return () => controller.abort();
  }, [path, key]);
  const current = !!path && state.key === key;
  return {
    data: current ? state.data : null,
    loading: !!path && (!current || state.loading),
    error: current ? state.error : "",
    reload,
  };
}
