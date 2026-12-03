# Flash-Crash Circuit Breaker

Reactive Omni Buildathon — Track 1, "Every Second Counts".

A reactive contract watches a controllable price feed on Base Sepolia and pauses a vault on Base Sepolia when the price falls too quickly.

Deadline: **2026-12-05 20:00 UTC** (21:00 WAT), per the [DoraHacks event page](https://dorahacks.io/hackathon/reactive-omni-buildathon/tracks).

## Architecture

```text
Base Sepolia (origin)      Reactive chain          Base Sepolia (destination)
PriceFeed              ->  CrashBreaker         ->  GuardedVault
emits PriceUpdated        react() checks rule       pause() via callback
                          emits/requests callback
```

## Milestones

- [x] **M0 — Skeleton + reconnaissance**: Foundry project, `.gitignore`, `.env.example`, stub `Makefile`, `docs/RECON.md`.
- [x] **M1 — Origin and destination contracts**: `PriceFeed`, `GuardedVault`, unit tests.
- [x] **M2 — Reactive contract**: subscription, `react()`, Rule 1 threshold tests, full local loop.
- [ ] **M3 — On-chain gate**: deploy to Base Sepolia + Lasna and demonstrate one full loop with tx hashes.
- [ ] **M4 — Re-arming**: implement the human-selected option and test it.
- [ ] **M5 — Security**: threat model, static analysis, fuzz and invariant suites, coverage.
- [ ] **M6 — Demo + deployment automation**: scripts, `Makefile`, `docs/DEMO.md`, explorer links.
- [ ] **M7 — Craft pass**: README, NatSpec, formatting, final verification.

## Deployments

| Contract | Network | Address |
| --- | --- | --- |
| PriceFeed | Base Sepolia | TBD |
| GuardedVault | Base Sepolia | TBD |
| CrashBreaker | Reactive Lasna | TBD |

## Full-loop transactions

| Step | Network | Tx hash |
| --- | --- | --- |
| Origin `PriceUpdated` | Base Sepolia | TBD |
| Reactive transaction | Reactive Lasna | TBD |
| Callback `pause` | Base Sepolia | TBD |

## Local development

```bash
forge build
forge test
forge fmt
```

Copy `.env.example` to `.env` and fill it in. Never commit `.env`.

## M3 preparation

Deployment scripts exist but are not executed automatically. Fill `.env`, export it, then run in order:

```bash
set -a; source .env; set +a
make predict
make deploy-price-feed
make deploy-vault
make deploy-breaker
make fund-callback
make fund-reactive
make demo-crash
```

`make predict` prints the CREATE addresses for the next vault and reactive deployments. Put them in `VAULT_ADDR` and `REACTIVE_CONTRACT_ADDR` before deploying those contracts. Keep `ORIGIN_PRIVATE_KEY` separate from `DESTINATION_PRIVATE_KEY` so the predicted vault nonce stays valid.

M3 stays unchecked until deployed addresses and full-loop tx hashes are recorded below.

## Later

- Rule 2: cumulative drop over N updates.
- Additional chains (Unichain Sepolia).
- Frontend or dashboard.
- Long-lived production deployment.
