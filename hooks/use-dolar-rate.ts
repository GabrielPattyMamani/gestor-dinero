"use client";

import { useEffect, useState } from "react";
import type { DolarRate } from "@/types";

type State = {
  rate: DolarRate | null;
  loading: boolean;
  error: boolean;
};

export function useDolarRate(): State {
  const [state, setState] = useState<State>({ rate: null, loading: true, error: false });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/dolar")
      .then(r => r.json())
      .then((data: DolarRate) => {
        if (!cancelled && !("error" in data)) {
          setState({ rate: data, loading: false, error: false });
        } else if (!cancelled) {
          setState({ rate: null, loading: false, error: true });
        }
      })
      .catch(() => {
        if (!cancelled) setState({ rate: null, loading: false, error: true });
      });
    return () => { cancelled = true; };
  }, []);

  return state;
}
