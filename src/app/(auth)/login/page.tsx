"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Surface } from "@/components/ui/surface";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("Raka Pratama");
  const [email, setEmail] = useState("raka@bacaaa.id");
  const [password, setPassword] = useState("PasswordKuat123!");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/sign-in/email" : "/api/auth/sign-up/email";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login" ? { email, password } : { name, email, password }
        ),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Autentikasi gagal.");
      }
      toast.success(
        mode === "login" ? "Berhasil masuk." : "Akun berhasil dibuat."
      );
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-[#FAFAFA] px-4 py-12">
      <Surface className="w-full max-w-md p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5">
          <Link href="/" className="inline-flex items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/bacaaa-logo.png"
              alt="bacaaa"
              className="h-16 w-auto object-contain"
            />
          </Link>
          <h1 className="pt-2 text-2xl font-bold tracking-tight text-[#111111]">
            {mode === "login" ? "Masuk ke Akun Anda" : "Daftar Peserta Baru"}
          </h1>
          <p className="text-sm text-[#52525B]">
            Akses simulasi CPNS, tes psikologi, asesmen anak, dan ruang Studio B2B.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="space-y-1.5">
              <label htmlFor="name" className="block text-xs font-semibold text-[#3F3F46]">
                Nama Lengkap
              </label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-xs font-semibold text-[#3F3F46]">
              Email
            </label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-xs font-semibold text-[#3F3F46]">
              Kata Sandi
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading
              ? "Memproses..."
              : mode === "login"
                ? "Masuk"
                : "Buat Akun"}
          </Button>
        </form>

        <div className="border-t border-[#E5E5E3] pt-4 text-center text-xs text-[#52525B]">
          {mode === "login" ? (
            <button
              type="button"
              onClick={() => setMode("register")}
              className="font-medium text-[#0F766E] hover:underline cursor-pointer"
            >
              Belum punya akun? Daftar sekarang
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setMode("login")}
              className="font-medium text-[#0F766E] hover:underline cursor-pointer"
            >
              Sudah memiliki akun? Masuk di sini
            </button>
          )}
        </div>
      </Surface>
    </div>
  );
}
