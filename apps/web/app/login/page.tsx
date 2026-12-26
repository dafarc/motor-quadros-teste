"use client";

import { useEffect, useState } from "react";

import {
  AuthError,
  AuthShell,
  authInput,
  authLink,
  authPrimary,
  authSecondary,
  PasswordInput,
} from "@/components/auth/ui";
import { authMessage } from "@/lib/authMessages";
import { createClient } from "@/lib/supabase/client";

// Duas formas de entrar: senha ou código enviado ao e-mail (D14). Só entra quem
// já foi cadastrado por um gestor: nenhuma das duas cria usuário novo.
// O botão do Google só aparece com NEXT_PUBLIC_GOOGLE_LOGIN=1.
const GOOGLE_ENABLED = process.env.NEXT_PUBLIC_GOOGLE_LOGIN === "1";
const RESEND_SECONDS = 60;
const SET_PASSWORD_PATH = "/definir-senha";

/** Para que serve o código: entrar, ou criar uma senha (esqueceu ou nunca teve). */
type Purpose = "login" | "password";

function nextParam(): string | null {
  return new URLSearchParams(window.location.search).get("next");
}

function safeNext(next: string | null): string {
  // Só caminhos internos; evita redirecionar para outro site.
  if (next && next.startsWith("/") && !next.startsWith("//")) return next;
  return "/";
}

export default function LoginPage() {
  const [step, setStep] = useState<"start" | "forgot" | "code">("start");
  const [purpose, setPurpose] = useState<Purpose>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);

  // Mostra o motivo vindo do /auth/callback (?error=...).
  useEffect(() => {
    const e = new URLSearchParams(window.location.search).get("error");
    if (e) setError(authMessage(e));
  }, []);

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  function goTo(next: "start" | "forgot") {
    setStep(next);
    setError(null);
    setPassword("");
  }

  function callbackUrl(next: string | null): string {
    const url = new URL("/auth/callback", window.location.origin);
    if (next) url.searchParams.set("next", next);
    return url.toString();
  }

  async function signInWithPassword(e: React.FormEvent) {
    e.preventDefault();
    const addr = email.trim().toLowerCase();
    if (!addr || !password) return;
    setLoading(true);
    setError(null);
    const { error } = await createClient().auth.signInWithPassword({ email: addr, password });
    if (error) {
      setLoading(false);
      setError(authMessage(error));
      return;
    }
    // Recarga completa para o servidor ler a sessão nova nos cookies.
    window.location.assign(safeNext(nextParam()));
  }

  async function sendCode(why: Purpose) {
    const addr = email.trim().toLowerCase();
    if (!addr) {
      setError("Escreva o seu e-mail para receber o código.");
      return;
    }
    setLoading(true);
    setError(null);
    setPassword("");
    const auth = createClient().auth;
    // O e-mail traz o código e também um link; o link cai no callback.
    const { error } =
      why === "login"
        ? await auth.signInWithOtp({
            email: addr,
            options: { shouldCreateUser: false, emailRedirectTo: callbackUrl(nextParam()) },
          })
        : await auth.resetPasswordForEmail(addr, { redirectTo: callbackUrl(SET_PASSWORD_PATH) });
    setLoading(false);
    if (error) {
      setError(authMessage(error));
      return;
    }
    setEmail(addr);
    setCode("");
    setPurpose(why);
    setStep("code");
    setWait(RESEND_SECONDS);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (code.length < 6) return;
    setLoading(true);
    setError(null);
    const { error } = await createClient().auth.verifyOtp({
      email,
      token: code,
      type: purpose === "login" ? "email" : "recovery",
    });
    if (error) {
      setLoading(false);
      setError(authMessage(error));
      return;
    }
    window.location.assign(purpose === "login" ? safeNext(nextParam()) : SET_PASSWORD_PATH);
  }

  async function signInWithGoogle() {
    setLoading(true);
    setError(null);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl(nextParam()) },
    });
    if (error) {
      setError(authMessage(error));
      setLoading(false);
    }
  }

  const emailField = (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-neutral-800" htmlFor="email">
        E-mail
      </label>
      <input
        id="email"
        type="email"
        inputMode="email"
        autoComplete="username"
        autoFocus
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="voce@exemplo.com"
        className={authInput}
      />
    </div>
  );

  if (step === "code") {
    return (
      <AuthShell
        title="Confira seu e-mail"
        intro={
          purpose === "login" ? (
            <>
              Enviamos um código para <strong className="font-semibold text-neutral-800">{email}</strong>.
            </>
          ) : (
            <>
              Se <strong className="font-semibold text-neutral-800">{email}</strong> tiver acesso, o código
              para definir a senha chega em instantes.
            </>
          )
        }
      >
        <form onSubmit={verify} className="flex flex-col gap-4">
          <AuthError>{error}</AuthError>
          <div className="flex flex-col gap-1.5">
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
              className={`${authInput} text-center font-mono tracking-[0.3em]`}
            />
          </div>
          <button type="submit" disabled={loading || code.length < 6} className={authPrimary}>
            {loading ? "Conferindo…" : purpose === "login" ? "Entrar" : "Continuar"}
          </button>
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => goTo("start")} className={authLink}>
              Voltar
            </button>
            <button
              type="button"
              onClick={() => sendCode(purpose)}
              disabled={loading || wait > 0}
              className={authLink}
            >
              {wait > 0 ? `Reenviar em ${wait}s` : "Reenviar código"}
            </button>
          </div>
          <p className="text-xs text-neutral-500">
            Não chegou? Olhe a caixa de spam. O código vale por 1 hora.
          </p>
        </form>
      </AuthShell>
    );
  }

  if (step === "forgot") {
    return (
      <AuthShell
        title="Definir senha"
        intro="Serve para quem esqueceu a senha e para quem ainda não tem uma. Vamos mandar um código para o seu e-mail."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendCode("password");
          }}
          className="flex flex-col gap-4"
        >
          <AuthError>{error}</AuthError>
          {emailField}
          <button type="submit" disabled={loading || !email.trim()} className={authPrimary}>
            {loading ? "Enviando…" : "Receber código"}
          </button>
          <button type="button" onClick={() => goTo("start")} className={`${authLink} self-start`}>
            Voltar
          </button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Entrar">
      <form onSubmit={signInWithPassword} className="flex flex-col gap-4">
        <AuthError>{error}</AuthError>
        {emailField}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-neutral-800" htmlFor="password">
            Senha
          </label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="button" onClick={() => goTo("forgot")} className={`${authLink} mt-1 self-start`}>
            Esqueci ou ainda não tenho senha
          </button>
        </div>
        <button
          type="submit"
          disabled={loading || !email.trim() || !password}
          className={authPrimary}
        >
          {loading && password ? "Entrando…" : "Entrar"}
        </button>
      </form>

      <div className="my-5 flex items-center gap-3 text-xs text-neutral-500">
        <span aria-hidden className="h-px flex-1 bg-neutral-200" />
        ou
        <span aria-hidden className="h-px flex-1 bg-neutral-200" />
      </div>

      <div className="flex flex-col gap-3">
        <button type="button" onClick={() => sendCode("login")} disabled={loading} className={authSecondary}>
          {loading && !password ? "Enviando…" : "Receber um código por e-mail"}
        </button>
        {GOOGLE_ENABLED && (
          <button type="button" onClick={signInWithGoogle} disabled={loading} className={authSecondary}>
            Entrar com Google
          </button>
        )}
      </div>
    </AuthShell>
  );
}
