# Causal Verify GitHub Action

A GitHub Action for the Causal Verification Gate.

It sends generated Python source and pytest tests to `POST /v1/verify`, then fails CI unless the verification gate passes.

**Gateway:** this Action has no default gateway. Set `gateway-url` to a verification gateway you operate or trust.

The former hosted gateway at `causal-engine-gateway.fly.dev` was retired on 2026-12-22 and is no longer operated by this project. Do not send source, tests or API keys to that address. Releases up to v1.1.0 still default to it, so always set `gateway-url` explicitly.

**Category:** trusted verification records for AI-generated software.

Version 1.1 requires an issuer-authenticated receipt, independently verifies its signature, and binds it to the exact local source and pytest contract before CI can pass.


## Try One Outcome Proof Free

I am accepting the first five eligible public Python repositories.

Send only:

- the public GitHub repository URL
- one sentence: **"when ______ happens, ______ must be true."**

I will run the repository's current checks and Noticer side by side, then return the public evidence. The free proof is operator-run: no email signup, credits, API key, private code, or production access is required from the tester.

[Open a free outcome-proof request](https://github.com/zensteagarden/causal-verifier-action/issues/new?template=free-outcome-proof.yml)

This is a controlled technical proof, not a promise that the repository contains a bug. Eligible requests must be reproducible safely from public code.

## Live Signed Verification Receipt

[View the public issuer-authenticated Causal receipt](https://github.com/zensteagarden/causal-verifier-action/actions/runs/32189632078).

That successful live run returned and independently verified a DSSE/Ed25519 envelope containing:

- an in-toto Statement v1;
- the official `https://in-toto.io/attestation/test-result/v0.1` predicate;
- the SHA-256 digest of the exact synthetic Python source;
- the SHA-256 digest of the exact synthetic pytest contract;
- the mechanical result `PASSED`;
- a signature matching the gateway's published Ed25519 verification key.

The public workflow reconstructed DSSE pre-authentication encoding and verified the signature independently with Node's cryptographic library. Its final result is `DSSE signature: VALID`. The receipt contains no submitted source, tests, API credential, or private signing material.


## Verify a Receipt Offline

Save a gateway response as `receipt.json`, then run:

```bash
node verify-receipt.js --receipt receipt.json --keys keys.json
```

The verifier needs the issuer's public Ed25519 keyset and has no built-in keyset address. Pass a saved keyset file, or an `https` URL you trust, with `--keys`. Add `--source solution.py --tests test_solution.py` to prove that local files match the signed digests.

It prints `VALID`, `INVALID`, or `UNTRUSTED` and exits nonzero unless the DSSE signature, statement shape, key trust status, and any supplied file digests verify.

## What It Does

Your coding agent says the code works. This action checks whether it actually passes the verification contract.

The action:

- runs a local, source-private AST preflight over the selected pytest contract
- rejects high-confidence false-green patterns before source or tests leave the runner
- reads a Python source file
- reads a required pytest verification contract
- calls the metered verification API
- passes CI only when the API returns a passing result and a valid DSSE/Ed25519 receipt
- independently binds the signed receipt to the submitted source and tests
- fails CI on test failure, HTTP errors, timeouts, and HTTP 402 credit exhaustion
- masks `cek_` API keys in logs
- does not print submitted source or tests by default
- blocks configured source and test paths from escaping the GitHub workspace

## Contract Assurance Preflight

Ordinary pytest treats a test as passing when it exits without an exception. That means a comparison can run, return `False`, be discarded, and still produce a green check.

Before calling the gateway, Noticer now parses the selected pytest contract locally and fails closed on high-confidence patterns including:

- discarded comparisons such as `actual == expected`
- discarded Boolean helpers such as `np.allclose(...)`
- constant-true assertions
- swallowed exceptions
- selected contracts containing no test functions

The preflight emits finding codes and line numbers only. It does not print or transmit source while reporting a finding.

`contract-preflight` defaults to `true`. Setting it to `false` is a compatibility escape hatch and removes the assurance that these patterns were checked. Self-hosted runners require Python 3.10 or newer.

## Accepted Pilot Installation

The free outcome proof above is run by the operator and does not require the tester to create an account or handle an API key.

Self-service email signup is paused during the controlled beta. If a proof is accepted for an installed pilot, the operator privately provisions a `cek_` API key. Never place a key in an issue, pull request, chat, screenshot, or workflow file.

### 1. Add the GitHub Secret

In the accepted pilot repository, add:

```text
CAUSAL_ENGINE_API_KEY=cek_your_privately_provisioned_key
```

### 2. Add the Workflow

Create `.github/workflows/causal-verify.yml`:

```yaml
name: Noticer Outcome Gate

on:
  pull_request:
    types: [opened, synchronize, reopened]
  workflow_dispatch:

jobs:
  verify:
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - uses: zensteagarden/causal-verifier-action@1a7c4f6e21f4218e78b6311b4df6811ae8790148
        with:
          api-key: ${{ secrets.CAUSAL_ENGINE_API_KEY }}
          gateway-url: https://your-gateway.example
          source-path: solution.py
          test-path: test_solution.py
```

Replace `https://your-gateway.example` with the gateway base URL provided for the pilot. Write the address in the workflow itself. The immutable Action commit above is the v1.1.0 release, which falls back to the retired address when `gateway-url` is empty. Replace the example paths with the selected Python source and pytest outcome contract. `test-path` is required so a passing result proves declared behavior rather than syntax alone.

## Inputs

| Name | Required | Default | Description |
| --- | --- | --- | --- |
| `api-key` | yes | | `cek_` key privately provisioned for an accepted pilot. |
| `gateway-url` | yes | | Gateway base URL. No default. Use a gateway you operate or trust. |
| `source-path` | no | first changed `.py` on PR | Python file to verify. |
| `test-path` | yes | | Pytest file defining the verification contract. |
| `require-signed-receipt` | no | `true` | Reject missing, invalid, unknown-key, or revoked-key receipts. |
| `contract-preflight` | no | `true` | Reject high-confidence false-green pytest patterns locally before gateway submission. |
| `timeout-seconds` | no | `120` | Client-side request timeout, 5-600 seconds. |

## Outputs

| Name | Description |
| --- | --- |
| `passed` | `true` when verification passed. |
| `status` | `pass`, `fail`, `SETTLED`, `FAILED`, `PAYMENT_REQUIRED`, or `HTTP_ERROR`. |
| `cycle-status` | Backward-compatible alias for `status`. |
| `endpoint-id` | Endpoint id or content hash when returned. |
| `checkout-url` | Stripe Checkout URL on HTTP 402 when returned. |
| `credits-remaining` | Remaining credits when returned. |
| `request-id` | Request id when returned. |
| `http-status` | HTTP status from `/v1/verify`. |
| `ast-valid` | AST validity signal when returned. |
| `error-type` | Machine-readable error type when returned. |
| `receipt-id` | Content-addressed receipt identifier. |
| `receipt-url` | Permanent receipt lookup URL. |
| `receipt-authentication` | Receipt authentication mode. |
| `preflight-status` | Local verdict: `PASS`, `FAIL`, `SKIPPED`, or `HARNESS_ERROR`. |
| `preflight-findings` | Count of blocking high-confidence contract findings. |
| `preflight-codes` | Comma-separated finding codes without source content. |

## Response Compatibility

Passing jobs require a valid signed receipt by default. Legacy or private gateways can be tested temporarily with `require-signed-receipt: false`, but that removes issuer authentication and should not be used as a trusted merge gate.

Legacy response:

```json
{
  "cycle_result": {
    "status": "SETTLED"
  }
}
```

MVP response:

```json
{
  "status": "pass",
  "passed": true,
  "credits_remaining": 19
}
```

## Source and Secret Protection

- Store API keys only in GitHub Secrets.
- The action masks `cek_` keys in logs.
- Submitted source code and tests are sent to the configured verification gateway but are not printed in CI logs by default.
- Do not use this action for repositories containing secrets in source files.
- Do not point `gateway-url` at a third-party URL unless you intentionally trust that service with submitted source and tests.
- The action blocks configured file paths from escaping `GITHUB_WORKSPACE`.

## HTTP 402

When credits are exhausted, the engine returns HTTP 402. This action fails the job and writes `checkout-url` when the API provides one.


## License and Ownership Boundary

The MIT license applies to the software contained in this repository. It does not grant rights to the NOTICER name or to separately hosted service code, private verifier implementations, signing private keys, customer evidence, proprietary outcome-contract methods, or other material not included here. See [NOTICE.md](NOTICE.md).

## Documentation

- [Controlled beta and trial rules](docs/CONTROLLED_BETA.md)
- [Accepted pilot quickstart](docs/QUICKSTART.md)
- [API v1 compatibility contract](docs/API_V1.md)
- [Security and safe support](SECURITY.md)
- [MVP launch readiness](docs/LAUNCH_READINESS.md)
- [Trust model and proof](docs/TRUST_MODEL.md)
- [Changelog](CHANGELOG.md)
