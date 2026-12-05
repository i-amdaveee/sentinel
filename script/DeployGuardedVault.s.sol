// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Script, console} from "forge-std/Script.sol";
import {IPayable} from "@reactive/interfaces/IPayable.sol";
import {GuardedVault} from "../contract/GuardedVault.sol";

contract DeployGuardedVault is Script {
    function run() external returns (GuardedVault vault) {
        uint256 deployerKey = vm.envUint("DESTINATION_PRIVATE_KEY");
        address callbackProxy = vm.envAddress("BASE_SEPOLIA_CALLBACK_PROXY_ADDR");
        address callbackSender = vm.envAddress("REACTIVE_CONTRACT_ADDR");
        address deployer = vm.addr(deployerKey);

        vm.startBroadcast(deployerKey);
        vault = new GuardedVault(IPayable(payable(callbackProxy)), callbackSender, deployer);
        vm.stopBroadcast();

        console.log("VAULT_ADDR", address(vault));
    }
}
