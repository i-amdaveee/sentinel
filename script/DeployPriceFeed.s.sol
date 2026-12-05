// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Script, console} from "forge-std/Script.sol";
import {PriceFeed} from "../contract/PriceFeed.sol";

contract DeployPriceFeed is Script {
    function run() external returns (PriceFeed feed) {
        uint256 deployerKey = vm.envUint("ORIGIN_PRIVATE_KEY");
        uint256 initialPrice = vm.envUint("INITIAL_PRICE");

        vm.startBroadcast(deployerKey);
        feed = new PriceFeed(initialPrice);
        vm.stopBroadcast();

        console.log("PRICE_FEED_ADDR", address(feed));
    }
}
