import { create } from "zustand";

interface AuthLockState {
  isLocked: boolean;
  lock: () => void;
  unlock: () => void;
}

// Tidak dipersist: setiap refresh harus kembali terkunci.
export const useAuthLockStore = create<AuthLockState>()((set) => ({
  isLocked: true,
  lock: () => set({ isLocked: true }),
  unlock: () => set({ isLocked: false }),
}));
