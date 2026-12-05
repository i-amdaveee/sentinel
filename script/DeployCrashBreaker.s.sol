// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Script, console} from "forge-std/Script.sol";
import {CrashBreaker} from "../contract/CrashBreaker.sol";

contract DeployCrashBreaker is Script {
    function run() external returns (CrashBreaker breaker) {
        uint256 deployerKey = vm.envUint("REACTIVE_PRIVATE_KEY");
        address priceFeed = vm.envAddress("PRICE_FEED_ADDR");
        address vault = vm.envAddress("VAULT_ADDR");
        uint256 initialPrice = vm.envUint("INITIAL_PRICE");
        uint256 dropBps = vm.envUint("DROP_BPS");
        uint64 callbackGasLimit = uint64(vm.envUint("CALLBACK_GAS_LIMIT"));

        vm.startBroadcast(deployerKey);
        breaker = new CrashBreaker(priceFeed, vault, initialPrice, dropBps, callbackGasLimit);
        vm.stopBroadcast();

        console.log("REACTIVE_CONTRACT_ADDR", address(breaker));
    }
}
