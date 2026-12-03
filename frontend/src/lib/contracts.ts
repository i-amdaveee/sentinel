import { baseSepolia } from "wagmi/chains";

export const CHAIN = baseSepolia;

export const ADDRESSES = {
  priceFeed: "0x7137a9cB1E635AF4e62A477a7ADD83d9Cb981Fde" as `0x${string}`,
  vault: "0xa02028087108db955bEC2eD5d4d3E19f6F2f58fC" as `0x${string}`,
  crashBreaker: "0x0f2bAd2abCf8ec5B3Ae37C70175A3bCC53514180" as `0x${string}`,
} as const;

export const PRICE_FEED_ABI = [
  {
    name: "currentPrice",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "round",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "setPrice",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "newPrice_", type: "uint256" }],
    outputs: [],
  },
  {
    name: "crash",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "bps_", type: "uint256" }],
    outputs: [],
  },
  {
    name: "PriceUpdated",
    type: "event",
    inputs: [
      { name: "round", type: "uint256", indexed: true },
      { name: "price", type: "uint256", indexed: false },
    ],
  },
] as const;

export const VAULT_ABI = [
  {
    name: "paused",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "bool" }],
  },
  {
    name: "balanceOf",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "deposit",
    type: "function",
    stateMutability: "payable",
    inputs: [],
    outputs: [],
  },
  {
    name: "withdraw",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "amount_", type: "uint256" }],
    outputs: [],
  },
  {
    name: "resume",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },
  {
    name: "CircuitBroken",
    type: "event",
    inputs: [
      { name: "previousPrice", type: "uint256", indexed: false },
      { name: "newPrice", type: "uint256", indexed: false },
    ],
  },
  {
    name: "Resumed",
    type: "event",
    inputs: [],
  },
  {
    name: "Deposited",
    type: "event",
    inputs: [
      { name: "account", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
  {
    name: "Withdrawn",
    type: "event",
    inputs: [
      { name: "account", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
] as const;
