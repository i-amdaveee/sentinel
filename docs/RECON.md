# RECON — Reactive Network facts used by this project

Checked 2026-11-30. No contract code was written before this document.

## Event deadline

- The DoraHacks page lists the deadline as **2026-12-05 20:00 UTC**.
- This is the same instant as **21:00 WAT (UTC+1)**.
- Source: https://dorahacks.io/hackathon/reactive-omni-buildathon/tracks

## Networks

| Network | Role | Chain ID | RPC | Explorer | Source |
| --- | --- | --- | --- | --- | --- |
| Base Sepolia | origin and destination | `84532` | Not stated directly in Reactive docs; use a provider from Chainlist or your own RPC | https://sepolia.basescan.org | https://dev.reactive.network/origins-and-destinations |
| Reactive Lasna | reactive contract chain | `5318007` | `https://lasna-rpc.rnk.dev/` | https://lasna.reactscan.net | https://dev.reactive.network/reactive-mainnet |
| Reactive Mainnet | not used (testnets only) | `1597` | `https://mainnet-rpc.rnk.dev/` | https://reactscan.net | https://dev.reactive.network/reactive-mainnet |

The buildathon requires Lasna for the reactive leg: https://dorahacks.io/hackathon/reactive-omni-buildathon/tracks

## Core addresses

| Item | Address | Used by | Source |
| --- | --- | --- | --- |
| Reactive system contract (current Omni) | `0x8888888888888888888888888888888888888888` | subscriptions, `react()` delivery, callback requests | https://dev.reactive.network/reactive-mainnet and https://dev.reactive.network/ |
| Legacy system contract | `0x0000000000000000000000000000000000fffFfF` | legacy subscriptions and legacy cron events | https://dev.reactive.network/legacy/origins-and-destinations |
| **Base Sepolia callback proxy, current live page** | `0x476F44b11F5C942c58f4c8E3d0300E5710743585` | destination-side callback authentication and payment | https://dev.reactive.network/origins-and-destinations#testnet-chains |
| Base Sepolia callback proxy, legacy page | `0xa6eA49Ed671B8a4dfCDd34E36b7a75Ac79B8A5a6` | legacy callback authentication only | https://dev.reactive.network/legacy/origins-and-destinations |

**Known trap:** the two live pages disagree. Per the task instruction, the current page's value is the one recorded above: `0x476F44...`. The legacy value is recorded only for comparison. Do not mix them. Source of choice: https://dev.reactive.network/origins-and-destinations#testnet-chains

## Faucets and funding

| Item | Value | Source |
| --- | --- | --- |
| Base Sepolia faucet for lREACT | `0x2afaFD298b23b62760711756088F75B7409f5967` | https://dev.reactive.network/reactive-mainnet |
| Ethereum Sepolia faucet for lREACT | `0x9b9BB25f1A81078C544C829c5EB7822d747Cf434` | https://dev.reactive.network/reactive-mainnet |
| Exchange rate | 1 ETH → 100 lREACT; max 5 ETH per transaction | https://dev.reactive.network/reactive-mainnet |

Reactive-side execution:

- Reactive contracts pay for `react()` in **lREACT** on Lasna.
- `SYSTEM.depositTo(reactiveContract)` credits reserves; direct transfer raises the contract balance, and `AbstractPayer.pay()` settles debt when charged.
- Any debt blocks the next reactive transaction.
- Sources: https://dev.reactive.network/economy and https://dev.reactive.network/reactive-contracts

Destination-side execution:

- Callbacks are billed to the **callback recipient** in the destination chain's native token: ETH on Base Sepolia, not lREACT.
- Fund via `CALLBACK_PROXY.depositTo(vault)` with `--value`.
- A recipient in debt receives nothing; failed callbacks are still charged.
- Minimum requested callback gas is `100000`; requests below it are ignored. Reactive transactions are capped at `900000` gas.
- Sources: https://dev.reactive.network/economy, https://dev.reactive.network/callback-contracts, https://dev.reactive.network/debugging

## Current Omni pattern (what the live docs say new contracts should use)

Subscription in the constructor:

```solidity
SYSTEM.subscribe(
    originChainId,
    originContract,
    topic0,
    REACTIVE_IGNORE,
    REACTIVE_IGNORE,
    REACTIVE_IGNORE
);
```

`react()` entry point:

```solidity
function react(LogRecord memory log_) external onlySystem { ... }
```

Callback request:

```solidity
bytes memory payload = abi.encodeWithSignature(
    "pause(address,uint256,uint256)",
    address(0),
    previousPrice,
    newPrice
);

SYSTEM.requestCallbackV_1_0(
    ISystemContract.CallbackConfiguration_V_1_0({
        chainId: BASE_SEPOLIA_CHAIN_ID,
        recipient: vault,
        gasLimit: CALLBACK_GAS_LIMIT,
        payload: payload
    })
);
```

Callback receiver:

```solidity
function pause(address reactiveSender_, uint256 previousPrice_, uint256 newPrice_)
    external
    onlyServiceProvider
    onlyCallbackSender(reactiveSender_)
{ ... }
```

- Omni no longer runs ReactVMs. Reactive contracts are ordinary contracts on Lasna; `react()` is called by the system contract and guarded by `onlySystem`.
- The first `address` argument of a callback payload is overwritten by Reactive Network with the **reactive contract's address**. The function signature in the task prompt (`pause(address,uint256,uint256)`) remains correct, but in Omni the injected value is the reactive contract, not a legacy RVM/deployer address.
- `emit Callback(...)` still works but is deprecated; current code should call `SYSTEM.requestCallbackV_1_0(...)`.
- Sources: https://dev.reactive.network/, https://dev.reactive.network/reactive-contracts, https://dev.reactive.network/callback-contracts

Source-code cross-checks:

- `AbstractReactive.sol`: https://github.com/Reactive-Network/reactive-lib-omni/blob/master/src/base/AbstractReactive.sol
- `AbstractCallback.sol`: https://github.com/Reactive-Network/reactive-lib-omni/blob/master/src/base/AbstractCallback.sol
- `ISystemContract.sol`: https://github.com/Reactive-Network/reactive-lib-omni/blob/master/src/interfaces/ISystemContract.sol
- `IReactive.sol`: https://github.com/Reactive-Network/reactive-lib-omni/blob/master/src/interfaces/IReactive.sol

Note: the live docs show `react(LogRecord memory log_)` while `reactive-lib-omni`'s `IReactive` declares `react(LogRecord calldata log_)`. Both are shown in official sources; this needs a compile check, not a guess.

## Legacy pattern (matches the task prompt and the official test library)

- `service.subscribe(...)` called under `if (!vm)`.
- `react(LogRecord calldata log) external vmOnly`.
- Callback sent by `emit Callback(chainId, recipient, gasLimit, payload)`.
- First callback argument is the ReactVM ID (deployer address), checked with `rvmIdOnly`.
- Legacy system contract: `0x0000000000000000000000000000000000fffFfF`.
- Legacy Base Sepolia callback proxy: `0xa6eA49Ed671B8a4dfCDd34E36b7a75Ac79B8A5a6`.
- Sources: https://dev.reactive.network/legacy/events-&-callbacks, https://dev.reactive.network/legacy/reactive-library, https://dev.reactive.network/legacy/testing, https://github.com/Reactive-Network/reactive-lib

Official basic demo, which uses the legacy pattern: https://github.com/Reactive-Network/reactive-smart-contract-demos/tree/main/src/demos/basic

## Full-loop test library

`Reactive-Network/reactive-test-lib` simulates: origin event → subscription match → `react()` → callback → vault state change. It injects the RVM ID into the first callback argument and supports `triggerAndReact()` / `triggerFullCycle()`.

However, its mocks are **legacy-only**:

- system contract is etched at `0x...fffFfF`;
- it parses `Callback` events, not `CallbackRequest` / `requestCallbackV_1_0`;
- its `REACTIVE_CHAIN_ID` is `0x512512`;
- cron topic hashes differ from the current Omni page.

Sources: https://dev.reactive.network/legacy/testing and https://github.com/Reactive-Network/reactive-test-lib

Consequence: the task's requirement to use this library for the full-loop test is directly compatible with the legacy pattern, but **not** with the current Omni callback path without extra Omni-compatible mocks.

## Decisions required before M1

1. **Protocol version.** The task prompt specifies the legacy `emit Callback` / `vmOnly` / RVM-ID design, while the live docs say new contracts should use Omni `SYSTEM.requestCallbackV_1_0` / `onlySystem` / reactive-contract injection. The event is explicitly an Omni buildathon. My recommendation: use **Omni**, accept that `reactive-test-lib` needs a small Omni-compatible harness, and keep the legacy proxy address out of the project. Alternative: use **legacy**, which matches the prompt and test library exactly, but relies on deprecated callbacks and the legacy proxy. Need human choice.
2. **Re-arming.** Option 1: subscribe to the vault's `Resumed` event and re-arm automatically (stronger Integration story, more reactive logic). Option 2: re-arm when price recovers above the pre-crash price (simpler, but needs a stored pre-crash price and a defined recovery rule). My recommendation: **Option 1** if the protocol choice permits a second subscription. Need human choice.
