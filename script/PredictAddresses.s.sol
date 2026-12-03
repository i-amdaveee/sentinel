// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Script, console} from "forge-std/Script.sol";

contract PredictAddresses is Script {
    function run() external {
        uint256 baseFork = vm.createFork(vm.envString("BASE_SEPOLIA_RPC_URL"));
        vm.selectFork(baseFork);
        address baseDeployer = vm.addr(vm.envUint("DESTINATION_PRIVATE_KEY"));
        uint256 baseNonce = vm.getNonce(baseDeployer);

        uint256 reactiveFork = vm.createFork(vm.envString("REACTIVE_RPC_URL"));
        vm.selectFork(reactiveFork);
        address reactiveDeployer = vm.addr(vm.envUint("REACTIVE_PRIVATE_KEY"));
        uint256 reactiveNonce = vm.getNonce(reactiveDeployer);

        console.log("VAULT_ADDR", vm.computeCreateAddress(baseDeployer, baseNonce));
        console.log("REACTIVE_CONTRACT_ADDR", vm.computeCreateAddress(reactiveDeployer, reactiveNonce));
    }
}
