"use client";

import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/client";
import { APP_NAME } from "@/lib/brand";

// Entrada por código enviado ao e-mail (D14). Só entra quem já foi
// cadastrado por um gestor: o envio não cria usuário novo.
// O botão do Google só aparece com NEXT_PUBLIC_GOOGLE_LOGIN=1.
const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1";
const RESEND_SECONDS = 60;

function nextParam(): string | null {
  return new URLSearchParams(window.location.search).get("next");
}

function safeNext(next: string | null): string {
  // Só caminhos internos; evita redirecionar para outro site.
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return "/";
}

function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("signups not allowed") || m.includes("user not found")) {
    return "Este e-mail ainda não tem acesso. Peça a um gestor para cadastrar você.";
  }
  if (m.includes("expired") || m.includes("invalid")) {
    return "Código inválido ou vencido. Confira os números ou peça um novo código.";
  }
  if (m.includes("rate limit") || m.includes("security purposes")) {
    return "Muitas tentativas seguidas. Espere um minuto e tente de novo.";
  }
  return message;
}

export default function LoginPage() {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);

  // Mostra o motivo real vindo do /auth/callback (?error=...).
  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("error");
    if (e) setError(decodeURIComponent(e));
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    const addr = email.trim().toLowerCase();
    if (!addr) return;
    setLoading(true);
    setError(null);
    const supabase = createClient();
    // O e-mail traz o código e também um link; o link cai no callback.
    const callback = new URL("/auth/callback", window.location.origin);
    const next = nextParam();
    if (next) callback.searchParams.set("next", next);
    const { error } = await supabase.auth.signInWithOtp({
      email: addr,
      options: { shouldCreateUser: false, emailRedirectTo: callback.toString() },
    });
    setLoading(false);
    if (error) {
      setError(friendly(error.message));
      return;
    }
    setEmail(addr);
    setCode("");
    setStep("code");
    setWait(RESEND_SECONDS);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const token = code.replace(/\D/g, "");
    if (token.length < 6) return;
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
    if (error) {
      setLoading(false);
      setError(friendly(error.message));
      return;
    }
    // Recarga completa para o servidor ler a sessão nova nos cookies.
    window.location.assign(safeNext(nextParam()));
  }

  async function signInWithGoogle() {
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const callback = new URL("/auth/callback", window.location.origin);
    const next = nextParam();
    if (next) callback.searchParams.set("next", next);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callback.toString() },
    });
    if (error) {
      setError(error.message);
      setLoading(false);
    }
  }

  const input =
    "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2.5 text-sm text-neutral-900 outline-none focus:border-neutral-500";
  const primary =
    "w-full rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-800 disabled:opacity-60";

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-8 px-6">
      <div>
        <h1 className="text-2xl font-semibold">{APP_NAME}</h1>
        <p className="mt-2 text-sm text-neutral-600">
          {step === "email"
            ? "Entre com o seu e-mail. Vamos mandar um código de acesso."
            : `Enviamos um código de 6 números para ${email}.`}
        </p>
      </div>

      {step === "email" ? (
        <form onSubmit={sendCode} className="flex flex-col gap-3">
          <label className="text-sm font-medium text-neutral-800" htmlFor="email">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoFocus
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            className={input}
          />
          <button type="submit" disabled={loading || !email.trim()} className={primary}>
            {loading ? "Enviando…" : "Receber código"}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="flex flex-col gap-3">
          <label className="text-sm font-medium text-neutral-800" htmlFor="code">
            Código
          </label>
          <input
            id="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            maxLength={10}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            placeholder="000000"
            className={`${input} tracking-[0.4em] text-center text-lg`}
          />
          <button
            type="submit"
            disabled={loading || code.length < 6}
            className={primary}
          >
            {loading ? "Entrando…" : "Entrar"}
          </button>
          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={() => {
                setStep("email");
                setError(null);
              }}
              className="text-neutral-600 underline-offset-2 hover:underline"
            >
              Trocar e-mail
            </button>
            <button
              type="button"
              onClick={() => sendCode()}
              disabled={loading || wait > 0}
              className="text-neutral-600 underline-offset-2 hover:underline disabled:no-underline disabled:opacity-50"
            >
              {wait > 0 ? `Reenviar em ${wait}s` : "Reenviar código"}
            </button>
          </div>
          <p className="text-xs text-neutral-500">
            Não chegou? Olhe a caixa de spam. O código vale por 1 hora.
          </p>
        </form>
      )}

      {GOOGLE_ENABLED && step === "email" && (
        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-800 transition hover:bg-neutral-50 disabled:opacity-60"
        >
          Entrar com Google
        </button>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </main>
  );
}
