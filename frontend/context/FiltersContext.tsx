"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Timeframe } from "@/types/api";

interface FiltersState {
  brandId: number | null;
  setBrandId: (id: number) => void;
  timeframe: Timeframe;
  setTimeframe: (tf: Timeframe) => void;
}

const FiltersContext = createContext<FiltersState | null>(null);

export function FiltersProvider({ children }: { children: ReactNode }) {
  const [brandId, setBrandId] = useState<number | null>(null);
  const [timeframe, setTimeframe] = useState<Timeframe>("30d");

  return (
    <FiltersContext.Provider value={{ brandId, setBrandId, timeframe, setTimeframe }}>
      {children}
    </FiltersContext.Provider>
  );
}

export function useFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error("useFilters must be used within FiltersProvider");
  return ctx;
}
