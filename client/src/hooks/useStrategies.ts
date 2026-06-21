import { useEffect, useState } from "react";
import { fetchSamples, fetchStrategies } from "../lib/api";
import type { SampleInfo, StrategyDescriptor } from "../types/api";

export interface CatalogState {
  strategies: StrategyDescriptor[];
  samples: SampleInfo[];
  loading: boolean;
  error: string | null;
}

export function useCatalog(): CatalogState {
  const [state, setState] = useState<CatalogState>({
    strategies: [],
    samples: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;
    Promise.all([fetchStrategies(), fetchSamples()])
      .then(([strategies, samples]) => {
        if (active) setState({ strategies, samples, loading: false, error: null });
      })
      .catch((error: Error) => {
        if (active) {
          setState({ strategies: [], samples: [], loading: false, error: error.message });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
