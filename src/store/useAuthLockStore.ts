import { create } from "zustand";
import { closeVault } from "@/core/crypto/vault";

interface AuthLockState {
  isLocked: boolean;
  lock: () => void;
  /** Panggil hanya setelah kunci data dibuka (`openVault`). */
  unlock: () => void;
}

// Tidak dipersist: setiap refresh harus kembali terkunci.
export const useAuthLockStore = create<AuthLockState>()((set) => ({
  isLocked: true,
  lock: () => {
    set({ isLocked: true });
    closeVault();
  },
  unlock: () => set({ isLocked: false }),
}));
