import assert from "node:assert/strict";
import { test } from "node:test";

import { loginMethodFromClaims, passwordLoginAllowed } from "./session.ts";

const email = { providers: ["email"] };

test("código por e-mail, link de senha nova e Google provam o e-mail", () => {
  for (const method of ["otp", "recovery", "magiclink"]) {
    assert.equal(
      loginMethodFromClaims({ app_metadata: email, amr: [{ method, timestamp: 1 }] }),
      "verified-email",
    );
  }
  assert.equal(
    loginMethodFromClaims({ app_metadata: { providers: ["google"] }, amr: [{ method: "oauth" }] }),
    "verified-email",
  );
});

test("senha é reconhecida nos dois formatos do token", () => {
  assert.equal(
    loginMethodFromClaims({ app_metadata: email, amr: [{ method: "password", timestamp: 1 }] }),
    "password",
  );
  assert.equal(loginMethodFromClaims({ app_metadata: email, amr: ["password"] }), "password");
  assert.equal(
    loginMethodFromClaims({ app_metadata: email, amr: [{ method: "otp" }, { method: "password" }] }),
    "password",
  );
});

test("sessão anônima e provedor desconhecido continuam recusados", () => {
  assert.equal(loginMethodFromClaims({ is_anonymous: true, app_metadata: email }), null);
  assert.equal(loginMethodFromClaims({ app_metadata: { providers: ["github"] } }), null);
});

test("senha só vale para quem já está cadastrado com o mesmo id", () => {
  assert.equal(passwordLoginAllowed("a", { id: "a" }), true);
  assert.equal(passwordLoginAllowed("a", { id: "b" }), false);
  assert.equal(passwordLoginAllowed("a", null), false);
});
