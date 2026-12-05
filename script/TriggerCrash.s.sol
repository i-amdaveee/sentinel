// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Script, console} from "forge-std/Script.sol";
import {PriceFeed} from "../contract/PriceFeed.sol";

contract TriggerCrash is Script {
    function run() external {
        uint256 deployerKey = vm.envUint("ORIGIN_PRIVATE_KEY");
        PriceFeed feed = PriceFeed(vm.envAddress("PRICE_FEED_ADDR"));
        uint256 dropBps = vm.envUint("DROP_BPS");

        vm.startBroadcast(deployerKey);
        feed.crash(dropBps);
        vm.stopBroadcast();

        console.log("CRASH_TRIGGERED", address(feed));
        console.log("DROP_BPS", dropBps);
    }
}
