/**
 * De que forma a pessoa provou quem é, a partir do token já validado.
 *
 * O acesso interno é decidido pelo e-mail, então importa saber se o e-mail foi
 * provado. Google e código por e-mail provam que a pessoa é dona da caixa. A
 * senha não prova: uma conta criada direto na API do Supabase poderia declarar
 * o endereço de outra pessoa. Por isso a entrada por senha vale só para quem já
 * está cadastrado, com o mesmo id (ver `passwordLoginAllowed`).
 *
 * `app_metadata` e `amr` são escritos só pelo servidor de Auth; o usuário não os
 * altera.
 */
export type LoginMethod = "verified-email" | "password";

export type SessionClaims = {
  is_anonymous?: unknown;
  app_metadata?: unknown;
  amr?: unknown;
};

/** Null = sessão recusada (anônima ou de um provedor que o sistema não usa). */
export function loginMethodFromClaims(claims: SessionClaims): LoginMethod | null {
  if (claims.is_anonymous === true) return null;

  const providers = (claims.app_metadata as { providers?: unknown } | null | undefined)?.providers;
  if (Array.isArray(providers) && !providers.some((p) => p === "google" || p === "email")) {
    return null;
  }

  // `amr` traz objetos ({ method, timestamp }) ou, em alguns tokens, só o nome.
  const usedPassword =
    Array.isArray(claims.amr) &&
    claims.amr.some(
      (a) => a === "password" || (a as { method?: unknown } | null)?.method === "password",
    );
  return usedPassword ? "password" : "verified-email";
}

/**
 * Entrada por senha: só com cadastro feito pela gestão e ligado a esta mesma
 * conta. Um cadastro que apenas tem o mesmo e-mail não basta.
 */
export function passwordLoginAllowed(
  sessionUserId: string,
  existing: { id: string } | null | undefined,
): boolean {
  return !!existing && existing.id === sessionUserId;
}
