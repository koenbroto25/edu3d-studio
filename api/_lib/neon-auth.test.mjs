import test from "node:test";
import assert from "node:assert/strict";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import { verifyNeonJwt } from "./neon-auth.ts";
const ISSUER = "https://auth.example.test/edu3d/auth";
const USER_ID = "11111111-1111-4111-8111-111111111111";
let privateKey, jwks;
async function makeToken({ issuer = ISSUER, subject = USER_ID, expires = "15m", includeSubject = true } = {}) {
  let token = new SignJWT({ email: "verified@example.test" })
    .setProtectedHeader({ alg: "EdDSA", kid: "edu3d-test-key" }).setIssuer(issuer).setIssuedAt().setExpirationTime(expires);
  if (includeSubject) token = token.setSubject(subject);
  return token.sign(privateKey);
}
test("setup: generate EdDSA keys for JWT verification tests", async () => {
  const { publicKey, privateKey: pk } = await generateKeyPair("EdDSA");
  const publicJwk = await exportJWK(publicKey);
  publicJwk.kid = "edu3d-test-key"; publicJwk.alg = "EdDSA"; publicJwk.use = "sig";
  jwks = createLocalJWKSet({ keys: [publicJwk] });
  privateKey = pk;
});
test("accepts a signed EdDSA token with expected issuer and UUID subject", async () => {
  assert.deepEqual(await verifyNeonJwt(await makeToken(), jwks, ISSUER), { userId: USER_ID, email: "verified@example.test" });
});
test("rejects expired tokens", async () => assert.equal(await verifyNeonJwt(await makeToken({ expires: "-10s" }), jwks, ISSUER), null));
test("rejects unexpected issuers", async () => assert.equal(await verifyNeonJwt(await makeToken({ issuer: "https://attacker.example.test" }), jwks, ISSUER), null));
test("rejects missing or non-UUID subjects", async () => {
  assert.equal(await verifyNeonJwt(await makeToken({ includeSubject: false }), jwks, ISSUER), null);
  assert.equal(await verifyNeonJwt(await makeToken({ subject: "not-a-user-uuid" }), jwks, ISSUER), null);
});
test("rejects malformed tokens", async () => assert.equal(await verifyNeonJwt("not.a.jwt", jwks, ISSUER), null));
