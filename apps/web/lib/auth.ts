import { cache } from "react";

import { loginMethodFromClaims, type LoginMethod } from "@motor/core";

import { createClient } from "@/lib/supabase/server";

export type SessionUser = {
  id: string;
  email: string | undefined;
  user_metadata: Record<string, unknown>;
  /** Como a pessoa entrou nesta sessão. A senha tem uma regra a mais (ver lib/actor.ts). */
  method: LoginMethod;
};

/**
 * Usuário autenticado ou null, deduplicado por request com `cache()`.
 *
 * `getClaims()` valida a assinatura do token (ES256, chaves públicas do
 * projeto, guardadas em cache) sem ir ao servidor de Auth a cada clique — o
 * `getUser()` fazia uma ida e volta de rede por página. Expirado ou adulterado
 * → null, igual antes.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  // Entra quem se identificou pelo Google, pelo código enviado ao e-mail ou por
  // senha. A regra e o motivo de a senha ser tratada à parte estão no core.
  const method = loginMethodFromClaims(claims);
  if (!method) return null;
  return {
    id: claims.sub,
    email: claims.email,
    user_metadata: (claims.user_metadata as Record<string, unknown> | undefined) ?? {},
    method,
  };
});

/**
 * Classificação interno/externo pelo domínio do e-mail (PLANO.md): interno =
 * domínio da organização. Não confiar só no `hd` do Google — checar aqui.
 */
export function isInternalEmail(email: string | undefined | null): boolean {
  const domains = (process.env.INTERNAL_EMAIL_DOMAIN ?? "")
    .split(",")
    .map((d) => d.trim().toLowerCase())
    .filter(Boolean);
  if (!email || domains.length === 0) return false;
  const emailDomain = email.toLowerCase().split("@")[1] ?? "";
  return domains.includes(emailDomain);
}

// TODO(auth): montar o Actor completo do @motor/core (organizationId +
// permissions resolvidas dos papéis) quando as migrations estiverem aplicadas
// e a tabela app_user/role existir. Por ora só sessão + classificação.
