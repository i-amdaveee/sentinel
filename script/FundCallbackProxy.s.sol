// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Script, console} from "forge-std/Script.sol";

interface ICallbackProxy {
    function depositTo(address contract_) external payable;
}

contract FundCallbackProxy is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("DESTINATION_PRIVATE_KEY");
        address callbackProxy = vm.envAddress("BASE_SEPOLIA_CALLBACK_PROXY_ADDR");
        address vault = vm.envAddress("VAULT_ADDR");
        uint256 amount = vm.envUint("VAULT_FUNDING");

        vm.startBroadcast(deployerKey);
        ICallbackProxy(callbackProxy).depositTo{value: amount}(vault);
        vm.stopBroadcast();

        console.log("FUNDED_VAULT", vault);
        console.log("FUNDING_AMOUNT", amount);
    }
}
