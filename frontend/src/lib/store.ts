import { create } from "zustand";

export interface ScanEvent {
  id: string;
  source: "analyzer" | "generator" | "audit";
  score: number;
  label: string;
  timestamp: number;
}

interface ActivityState {
  events: ScanEvent[];
  addEvent: (e: Omit<ScanEvent, "id" | "timestamp">) => void;
}

// Session-only activity feed — intentionally not persisted to disk or a
// database, in keeping with the toolkit's "nothing is stored" posture.
export const useActivityStore = create<ActivityState>((set) => ({
  events: [],
  addEvent: (e) =>
    set((state) => ({
      events: [{ ...e, id: crypto.randomUUID(), timestamp: Date.now() }, ...state.events].slice(0, 12),
    })),
}));
