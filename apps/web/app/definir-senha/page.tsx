"use client";

import { useState } from "react";

import { AuthError, AuthShell, authPrimary, PasswordInput } from "@/components/auth/ui";
import { authMessage, MIN_PASSWORD } from "@/lib/authMessages";
import { createClient } from "@/lib/supabase/client";

/**
 * Cria ou troca a senha de quem já está com a sessão aberta (pelo código ou
 * link do e-mail). O middleware manda para /login quem chegar aqui sem sessão.
 * Fica fora do grupo (app): definir a senha não depende do cadastro nem do menu.
 */
export default function SetPasswordPage() {
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < MIN_PASSWORD) {
      setError(`Use pelo menos ${MIN_PASSWORD} caracteres.`);
      return;
    }
    if (password !== again) {
      setError("As duas senhas não são iguais.");
      return;
    }
    setLoading(true);
    setError(null);
    const { error } = await createClient().auth.updateUser({ password });
    if (error) {
      setLoading(false);
      setError(authMessage(error));
      return;
    }
    window.location.assign("/");
  }

  return (
    <AuthShell
      title="Crie sua senha"
      intro={`Use pelo menos ${MIN_PASSWORD} caracteres. Uma frase curta que só você conhece funciona bem.`}
    >
      <form onSubmit={save} className="flex flex-col gap-4">
        <AuthError>{error}</AuthError>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-neutral-800" htmlFor="new-password">
            Senha nova
          </label>
          <PasswordInput
            id="new-password"
            autoComplete="new-password"
            autoFocus
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-neutral-800" htmlFor="repeat-password">
            Repita a senha
          </label>
          <PasswordInput
            id="repeat-password"
            autoComplete="new-password"
            required
            value={again}
            onChange={(e) => setAgain(e.target.value)}
          />
        </div>
        <button type="submit" disabled={loading || !password || !again} className={authPrimary}>
          {loading ? "Salvando…" : "Salvar e entrar"}
        </button>
      </form>
    </AuthShell>
  );
}
