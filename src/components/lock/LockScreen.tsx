"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { LockIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";
import { Wordmark } from "@/components/Wordmark";
import { isPasswordConfigured, verifyPassword } from "@/core/auth/password";
import { useAuthLockStore } from "@/store/useAuthLockStore";

export function LockScreen() {
  const unlock = useAuthLockStore((state) => state.unlock);
  const inputRef = useRef<HTMLInputElement>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    isPasswordConfigured
      ? null
      : "Password belum dikonfigurasi. Isi NEXT_PUBLIC_APP_LOCK_PASSWORD_HASH, lalu build ulang.",
  );

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      if (await verifyPassword(password)) {
        unlock();
        return;
      }
      setError("Password salah. Coba lagi.");
    } catch {
      setError("Password tidak bisa diperiksa. Buka aplikasi lewat HTTPS.");
    }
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
            Terkunci. Masukkan password untuk melihat tugas.
          </p>
          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-semibold">
              Password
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
            disabled={!isPasswordConfigured || !password}
          >
            Buka kunci
          </Button>
        </form>
      </div>
    </main>
  );
}
