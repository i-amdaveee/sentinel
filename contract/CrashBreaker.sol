// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {AbstractReactive} from "@reactive/base/AbstractReactive.sol";
import {IReactive} from "@reactive/interfaces/IReactive.sol";
import {ISystemContract} from "@reactive/interfaces/ISystemContract.sol";

contract CrashBreaker is AbstractReactive {
    uint256 public constant BPS = 10_000;
    uint256 public constant BASE_SEPOLIA_CHAIN_ID = 84_532;
    uint64 public constant MIN_CALLBACK_GAS = 100_000;
    uint64 public constant MAX_CALLBACK_GAS = 900_000;
    bytes32 public constant PRICE_UPDATED_TOPIC = keccak256("PriceUpdated(uint256,uint256)");
    bytes32 public constant RESUMED_TOPIC = keccak256("Resumed()");

    address public immutable priceFeed;
    address public immutable vault;
    uint256 public immutable dropBps;
    uint64 public immutable callbackGasLimit;

    uint256 public lastPrice;
    bool public armed;

    event PriceRecorded(uint256 price);
    event RuleTriggered(uint256 previousPrice, uint256 newPrice, uint256 threshold);
    event Rearmed();

    error InvalidPriceFeed();
    error InvalidVault();
    error InvalidInitialPrice();
    error InvalidDropBps(uint256 bps);
    error InvalidCallbackGasLimit(uint64 gasLimit);

    constructor(address priceFeed_, address vault_, uint256 initialPrice_, uint256 dropBps_, uint64 callbackGasLimit_) {
        if (priceFeed_ == address(0)) revert InvalidPriceFeed();
        if (vault_ == address(0)) revert InvalidVault();
        if (initialPrice_ == 0) revert InvalidInitialPrice();
        if (dropBps_ == 0 || dropBps_ >= BPS) revert InvalidDropBps(dropBps_);
        if (callbackGasLimit_ < MIN_CALLBACK_GAS || callbackGasLimit_ > MAX_CALLBACK_GAS) {
            revert InvalidCallbackGasLimit(callbackGasLimit_);
        }

        priceFeed = priceFeed_;
        vault = vault_;
        dropBps = dropBps_;
        callbackGasLimit = callbackGasLimit_;
        lastPrice = initialPrice_;
        armed = true;

        SYSTEM.subscribe(
            BASE_SEPOLIA_CHAIN_ID,
            priceFeed_,
            uint256(PRICE_UPDATED_TOPIC),
            REACTIVE_IGNORE,
            REACTIVE_IGNORE,
            REACTIVE_IGNORE
        );

        SYSTEM.subscribe(
            BASE_SEPOLIA_CHAIN_ID,
            vault_,
            uint256(RESUMED_TOPIC),
            REACTIVE_IGNORE,
            REACTIVE_IGNORE,
            REACTIVE_IGNORE
        );
    }

    function react(IReactive.LogRecord calldata log_) external onlySystem {
        if (log_.chainId != BASE_SEPOLIA_CHAIN_ID) return;

        if (log_.contractAddress == vault && log_.topic0 == uint256(RESUMED_TOPIC)) {
            armed = true;
            emit Rearmed();
            return;
        }

        if (log_.contractAddress != priceFeed) return;
        if (log_.topic0 != uint256(PRICE_UPDATED_TOPIC)) return;
        if (!armed) return;

        uint256 newPrice = abi.decode(log_.data, (uint256));
        uint256 previousPrice = lastPrice;
        lastPrice = newPrice;
        emit PriceRecorded(newPrice);

        if (newPrice == 0 || newPrice >= previousPrice) return;

        uint256 threshold = Math.mulDiv(previousPrice, BPS - dropBps, BPS);
        if (newPrice > threshold) return;

        armed = false;
        bytes memory payload =
            abi.encodeWithSignature("pause(address,uint256,uint256)", address(0), previousPrice, newPrice);

        emit RuleTriggered(previousPrice, newPrice, threshold);
        SYSTEM.requestCallbackV_1_0(
            ISystemContract.CallbackConfiguration_V_1_0({
                chainId: BASE_SEPOLIA_CHAIN_ID,
                recipient: vault,
                gasLimit: callbackGasLimit,
                payload: payload
            })
        );
    }
}
