// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Script, console} from "forge-std/Script.sol";

interface IReactiveSystemFunder {
    function depositTo(address contract_) external payable;
}

contract FundReactive is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("REACTIVE_PRIVATE_KEY");
        address system = vm.envAddress("SYSTEM_CONTRACT_ADDR");
        address breaker = vm.envAddress("REACTIVE_CONTRACT_ADDR");
        uint256 amount = vm.envUint("REACTIVE_FUNDING");

        vm.startBroadcast(deployerKey);
        IReactiveSystemFunder(system).depositTo{value: amount}(breaker);
        vm.stopBroadcast();

        console.log("FUNDED_BREAKER", breaker);
        console.log("FUNDING_AMOUNT", amount);
    }
}
