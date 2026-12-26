/**
 * Traduz os erros do login para o que a pessoa pode fazer a respeito. Aceita o
 * erro da biblioteca do Supabase (`code` e `message`) ou o texto que chega na
 * URL. Um texto desconhecido nunca é mostrado como veio: o da URL pode ter sido
 * escrito por qualquer um.
 */
export type AuthErrorLike = { code?: string; message?: string };

export const MIN_PASSWORD = 8;

const GENERIC = "Não deu para entrar agora. Tente de novo em instantes.";

export function authMessage(error: AuthErrorLike | string): string {
  const e = typeof error === "string" ? { message: error } : error;
  const m = `${e.code ?? ""} ${e.message ?? ""}`.toLowerCase();
  const has = (...parts: string[]) => parts.some((p) => m.includes(p));

  // Um texto só para e-mail desconhecido e senha errada: não revela quem tem conta.
  if (has("invalid_credentials", "invalid login credentials")) {
    return "E-mail ou senha não conferem. Tente de novo ou receba um código por e-mail.";
  }
  if (has("rate_limit", "rate limit", "security purposes")) {
    return "Muitas tentativas seguidas. Espere um minuto e tente de novo.";
  }
  if (has("signups not allowed", "otp_disabled", "signup_disabled", "user not found", "user_not_found")) {
    return "Este e-mail ainda não tem acesso. Peça a um gestor para cadastrar você.";
  }
  if (has("code verifier", "code_verifier", "flow_state", "flow state")) {
    return "O botão do e-mail só funciona no navegador em que você fez o pedido. Aqui, peça um código novo e digite os números.";
  }
  if (has("same_password", "should be different")) {
    return "Essa já é a sua senha atual. Escolha outra.";
  }
  if (has("weak_password", "password should", "weak password")) {
    return "Essa senha é fácil de adivinhar. Use uma mais longa, com letras e números.";
  }
  if (has("reauthentication", "session_not_found", "session missing", "session_expired")) {
    return "Seu pedido venceu. Peça um código novo para definir a senha.";
  }
  if (has("email_not_confirmed", "email not confirmed")) {
    return "Seu e-mail ainda não foi confirmado. Entre uma vez com o código por e-mail.";
  }
  if (has("validation_failed", "email_address_invalid", "invalid format")) {
    return "Confira o e-mail: parece que falta alguma parte.";
  }
  if (has("expired", "invalid", "no_code")) {
    return "Código ou link inválido ou vencido. Peça um novo.";
  }
  return GENERIC;
}
