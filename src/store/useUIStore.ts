import { create } from "zustand";

export type TaskFilter = "all" | "active" | "completed";

export type AppView = "tasks" | "resume" | "backup";

interface UIState {
  view: AppView;
  setView: (view: AppView) => void;
  filter: TaskFilter;
  setFilter: (filter: TaskFilter) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  view: "tasks",
  setView: (view) => set({ view }),
  filter: "all",
  setFilter: (filter) => set({ filter }),
}));
