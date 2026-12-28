"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { LockIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";
import { Wordmark } from "@/components/Wordmark";
import { isPasswordConfigured, verifyPassword } from "@/core/auth/password";
import { changeVaultPassword, openVault } from "@/core/crypto/vault";
import { useAuthLockStore } from "@/store/useAuthLockStore";

export function LockScreen() {
  const unlock = useAuthLockStore((state) => state.unlock);
  const inputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  // Terisi jika password baru benar, tetapi data masih memakai password lama.
  const [newPassword, setNewPassword] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [error, setError] = useState<string | null>(
    isPasswordConfigured
      ? null
      : "Password belum dikonfigurasi. Isi NEXT_PUBLIC_APP_LOCK_PASSWORD_HASH, lalu build ulang.",
  );

  /** Mengembalikan pesan error, atau `null` jika tidak ada yang salah. */
  async function submitPassword(): Promise<string | null> {
    if (newPassword !== null) {
      if (!(await changeVaultPassword(password, newPassword))) {
        return "Password lama salah. Coba lagi.";
      }
      unlock();
      return null;
    }
    if (!(await verifyPassword(password))) return "Password salah. Coba lagi.";
    if (await openVault(password)) unlock();
    else setNewPassword(password);
    return null;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isChecking) return;
    setIsChecking(true);
    try {
      setError(await submitPassword());
    } catch {
      setError(
        window.isSecureContext
          ? "Data tugas tidak bisa dibuka. Muat ulang halaman, lalu coba lagi."
          : "Password tidak bisa diperiksa. Buka aplikasi lewat HTTPS.",
      );
    }
    setIsChecking(false);
    setPassword("");
    inputRef.current?.focus();
  }

  return (
    <main className="on-brand-area flex flex-1 flex-col justify-center px-6 py-12">
      <div className="mx-auto flex w-full max-w-md flex-col gap-10">
        <Wordmark className="text-5xl sm:text-6xl" />
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <p className="flex items-center gap-2 text-on-brand-muted">
            <LockIcon />
            {newPassword === null
              ? "Terkunci. Masukkan password untuk melihat tugas."
              : "Password aplikasi sudah diganti. Masukkan password lama sekali ini untuk membuka tugas yang tersimpan."}
          </p>
          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-semibold">
              {newPassword === null ? "Password" : "Password lama"}
            </label>
            {/* Tanpa atribut `name`: jika form terkirim sebelum JavaScript siap,
                password tidak ikut masuk ke URL. */}
            <Input
              ref={inputRef}
              id="password"
              type="password"
              autoComplete="current-password"
              autoFocus
              disabled={!isPasswordConfigured}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={error !== null}
              aria-describedby="password-error"
            />
            <p
              id="password-error"
              role="alert"
              className="border-l-4 border-strike pl-3 text-sm empty:hidden"
            >
              {error}
            </p>
          </div>
          <Button
            type="submit"
            variant="onBrandSolid"
            disabled={!isPasswordConfigured || !password || isChecking}
          >
            {isChecking ? "Membuka…" : "Buka kunci"}
          </Button>
        </form>
      </div>
    </main>
  );
}
