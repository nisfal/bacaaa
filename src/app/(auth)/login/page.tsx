"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Surface } from "@/components/ui/surface";
import { FourPointStar } from "@/components/ui/WayfarerIcons";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("Raka Pratama");
  const [email, setEmail] = useState("raka@bacaaa.id");
  const [password, setPassword] = useState("PasswordKuat123!");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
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
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      id="main-content"
      className="flex min-h-[100dvh] items-center justify-center bg-[#F4EBDD] px-4 py-12"
    >
      <Surface className="w-full max-w-md p-7 sm:p-9 space-y-6">
        <div className="space-y-3">
          <Link
            href="/"
            className="font-display inline-flex items-center gap-2 text-[28px] leading-none text-[#1B1814] focus-ring-wayfarer rounded-sm"
          >
            <FourPointStar size={11} className="bg-[#A4461F]" />
            <span>bacaaa</span>
          </Link>
          <h1 className="font-display pt-1 text-[34px] leading-[1.02] tracking-[-0.02em] text-[#1B1814]">
            {mode === "login" ? "Masuk ke akun Anda." : "Daftar peserta baru."}
          </h1>
          <p className="text-[15px] leading-[1.5] text-[#656058]">
            Akses simulasi CPNS, tes psikologi, asesmen anak, dan ruang Studio B2B.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="space-y-1.5">
              <label
                htmlFor="name"
                className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#656058]"
              >
                Nama Lengkap
              </label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-[#F4EBDD]"
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#656058]"
            >
              Email
            </label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-[#F4EBDD]"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-[11px] font-bold uppercase tracking-[0.14em] text-[#656058]"
            >
              Kata Sandi
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-[#F4EBDD]"
              required
              minLength={6}
            />
          </div>

          {errorMsg && (
            <p
              role="status"
              className="text-[14px] font-medium text-[#A4461F]"
            >
              {errorMsg}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={loading}
          >
            {loading
              ? "Memproses..."
              : mode === "login"
                ? "Masuk"
                : "Buat akun"}
          </Button>
        </form>

        <div className="border-t border-[rgba(27,24,20,0.12)] pt-4 text-center text-[14px] text-[#656058]">
          {mode === "login" ? (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setMode("register");
              }}
              className="font-semibold text-[#1B1814] underline underline-offset-4 hover:text-[#A4461F] cursor-pointer focus-ring-wayfarer rounded-sm"
            >
              Belum punya akun? Daftar sekarang
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setMode("login");
              }}
              className="font-semibold text-[#1B1814] underline underline-offset-4 hover:text-[#A4461F] cursor-pointer focus-ring-wayfarer rounded-sm"
            >
              Sudah memiliki akun? Masuk di sini
            </button>
          )}
        </div>
      </Surface>
    </main>
  );
}
