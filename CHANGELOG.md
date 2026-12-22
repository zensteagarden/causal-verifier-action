# Changelog

## Unreleased — Contract assurance preflight

- Add a local Python AST preflight before gateway submission.
- Reject discarded comparisons, discarded Boolean helpers, constant-true assertions, swallowed exceptions, and contracts with no test functions.
- Report privacy-safe finding codes and line numbers without printing submitted code.
- Add frozen false-green, repaired-contract, and nearby-good regression controls.
- Preserve an explicit compatibility escape hatch while enabling preflight by default.
- Breaking: remove the hosted default gateway. `gateway-url` is now required, and the Action fails closed before any request when it is missing.
- Breaking: `verify-receipt.js` now requires `--keys` and no longer fetches a keyset from a built-in address.
- Retire `causal-engine-gateway.fly.dev` in the docs. The hosted gateway was shut down on 2026-12-22.
- Proof workflows read the gateway from the repository variable `CAUSAL_GATEWAY_URL` and are skipped when it is not set.

## v1.1.0 — Trusted verification records

- Require independently verified DSSE/Ed25519 receipts by default.
- Bind passing CI results to the exact submitted source and pytest contract.
- Add permanent content-addressed receipt identifiers and retrieval URLs.
- Publish signing-key lifecycle states for rotation, retirement, and revocation.
- Add a public offline verifier with `VALID`, `INVALID`, and `UNTRUSTED` outcomes.
- Reject tampered payloads, unknown or revoked keys, and source/test digest mismatches.
- Add a tamper-evident receipt transparency chain.
- Expose receipt ID, URL, and authentication mode as Action outputs.
- Publish a successful live signed-gate proof using synthetic code and a disposable masked key.
- Preserve source, test, credential, and signing-key privacy.

## v1.0.0

- Initial production GitHub Action.
- Mandatory pytest contracts.
- HTTP 402 enforcement.
- Workspace and symlink escape protection.
- Gateway credential protections.
- Secret masking tests.
- Node 24 runtime.
