"use client";

import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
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
    <main className="mx-auto flex w-full max-w-xs flex-1 flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-semibold">Task Kill For Me terkunci</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <label htmlFor="password" className="text-sm font-medium">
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
          className="text-sm text-red-700 empty:hidden dark:text-red-400"
        >
          {error}
        </p>
        <Button type="submit" disabled={!isPasswordConfigured || !password}>
          Buka kunci
        </Button>
      </form>
    </main>
  );
}
