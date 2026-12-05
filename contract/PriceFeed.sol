// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract PriceFeed is Ownable {
    uint256 public constant BPS = 10_000;

    uint256 public currentPrice;
    uint256 public round;

    event PriceUpdated(uint256 indexed round, uint256 price);

    error ZeroPrice();
    error InvalidDropBps(uint256 bps);

    constructor(uint256 initialPrice_) Ownable(msg.sender) {
        _updatePrice(initialPrice_);
    }

    function setPrice(uint256 newPrice_) external onlyOwner {
        _updatePrice(newPrice_);
    }

    function crash(uint256 bps_) external onlyOwner {
        if (bps_ == 0 || bps_ >= BPS) revert InvalidDropBps(bps_);
        _updatePrice(Math.mulDiv(currentPrice, BPS - bps_, BPS));
    }

    function _updatePrice(uint256 newPrice_) private {
        if (newPrice_ == 0) revert ZeroPrice();
        currentPrice = newPrice_;
        round += 1;
        emit PriceUpdated(round, currentPrice);
    }
}
