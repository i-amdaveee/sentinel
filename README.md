# Sentinel

**Always watching, instantly reacting.**

Sentinel is an autonomous circuit breaker for DeFi vaults. A reactive on-chain guardian watches a price feed and pauses a vault the moment a flash crash is detected — no keeper, no bot, no human in the loop.

Built for the **Reactive Omni Buildathon** on Base Sepolia and Reactive Lasna.

## Why

Flash crashes move faster than any operator can react. By the time a team sees the alert, liquidity is already gone. Sentinel reacts in the same block sequence: the price feed records a crash, the reactive contract evaluates the rule, and the vault pauses itself before funds can be drained.

## How it works

```text
Base Sepolia (origin)      Reactive Lasna          Base Sepolia (destination)
PriceFeed              ->  CrashBreaker         ->  GuardedVault
emits PriceUpdated        reacts to the drop       pauses via callback
```

1. `PriceFeed` publishes a new price and emits `PriceUpdated`.
2. `CrashBreaker`, a reactive contract, subscribes to that event and checks the drop against its rule.
3. When the threshold is crossed, it requests a callback.
4. `GuardedVault` receives the callback and pauses immediately. Withdrawals stay open so users can exit; deposits and new risk are blocked until the owner re-arms it.

## Live on testnet

| Contract | Network | Address |
| --- | --- | --- |
| PriceFeed | Base Sepolia | [`0x7137...1fde`](https://sepolia.basescan.org/address/0x7137a9cB1E635AF4e62A477a7ADD83d9Cb981Fde) |
| GuardedVault | Base Sepolia | [`0xa020...58fc`](https://sepolia.basescan.org/address/0xa02028087108db955bEC2eD5d4d3E19f6F2f58fC) |
| CrashBreaker | Reactive Lasna | [`0x0f2b...4180`](https://lasna.reactscan.net/address/0x0f2bAd2abCf8ec5B3Ae37C70175A3bCC53514180) |

A full loop has been demonstrated on testnet: the price was crashed 10%, the reactive contract fired, and the vault paused.

| Step | Network | Transaction |
| --- | --- | --- |
| Trigger 10% crash | Base Sepolia | [`0x77ed...d6a1`](https://sepolia.basescan.org/tx/0x77ed28630f645f48c69672d09c19e93863aab932b3ea781ef4417c9911fed6a1) |
| Fund reactive contract | Reactive Lasna | [`0x59d3...f33`](https://lasna.reactscan.net/tx/0x59d3cc691bb396522eb2f7f04430a9c437258f4b479f115d27f3b048f88eff33) |
| Fund callback proxy | Base Sepolia | [`0x8583...18bf`](https://sepolia.basescan.org/tx/0x858375c8d2fcb1a2e76f850779c84ec6ef07a8ec6d941d1c06eb577b34dd18bf) |

## Frontend

A Next.js dashboard in [`frontend/`](./frontend) lets anyone connect a wallet, watch the live price and vault state, deposit and withdraw, trigger a test crash, and re-arm the vault.

```bash
cd frontend
npm install
npm run dev
```

Set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` in `frontend/.env.local` to enable WalletConnect / mobile wallets. Browser wallets work without it.

## Contracts

Solidity `0.8.29`, Foundry, OpenZeppelin, and the Reactive Omni library.

```bash
forge build
forge test
forge fmt
```

Deployment and funding scripts live in `script/`, with `make` targets for the full testnet flow. Secrets belong in `.env`, which is never committed.

## Status

- Live on Base Sepolia + Reactive Lasna with a verified end-to-end loop.
- Owner-controlled re-arming after a break.
- Withdrawals remain available while paused.
- More rules (cumulative drops, additional chains) and a hardened security pass are next.
