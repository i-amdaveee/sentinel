// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Test} from "forge-std/Test.sol";
import {PriceFeed} from "../contract/PriceFeed.sol";

contract PriceFeedTest is Test {
    uint256 internal constant BPS = 10_000;

    PriceFeed internal feed;

    address internal owner = makeAddr("owner");
    address internal user = makeAddr("user");

    function setUp() public {
        vm.prank(owner);
        feed = new PriceFeed(1_000 ether);
    }

    function test_ConstructorSetsInitialState() public view {
        assertEq(feed.currentPrice(), 1_000 ether);
        assertEq(feed.round(), 1);
        assertEq(feed.owner(), owner);
    }

    function test_OwnerCanSetPrice() public {
        vm.prank(owner);
        vm.expectEmit(true, false, false, true);
        emit PriceFeed.PriceUpdated(2, 2_000 ether);
        feed.setPrice(2_000 ether);

        assertEq(feed.currentPrice(), 2_000 ether);
        assertEq(feed.round(), 2);
    }

    function test_CrashReducesPriceByBps() public {
        vm.prank(owner);
        vm.expectEmit(true, false, false, true);
        emit PriceFeed.PriceUpdated(2, 700 ether);
        feed.crash(3_000);

        assertEq(feed.currentPrice(), 700 ether);
        assertEq(feed.round(), 2);
    }

    function testFuzz_Crash(uint256 price_, uint256 bps_) public {
        price_ = bound(price_, 1 ether, type(uint256).max);
        bps_ = bound(bps_, 1, 9_999);

        vm.prank(owner);
        feed.setPrice(price_);
        vm.prank(owner);
        feed.crash(bps_);

        assertEq(feed.currentPrice(), Math.mulDiv(price_, BPS - bps_, BPS));
    }

    function test_RevertWhen_InitialPriceIsZero() public {
        vm.expectRevert(PriceFeed.ZeroPrice.selector);
        new PriceFeed(0);
    }

    function test_RevertWhen_NonOwnerSetsPrice() public {
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, user));
        feed.setPrice(2_000 ether);
    }

    function test_RevertWhen_NonOwnerCrashesPrice() public {
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, user));
        feed.crash(3_000);
    }

    function test_RevertWhen_SetPriceIsZero() public {
        vm.prank(owner);
        vm.expectRevert(PriceFeed.ZeroPrice.selector);
        feed.setPrice(0);
    }

    function test_RevertWhen_CrashBpsIsZero() public {
        vm.prank(owner);
        vm.expectRevert(abi.encodeWithSelector(PriceFeed.InvalidDropBps.selector, 0));
        feed.crash(0);
    }

    function test_RevertWhen_CrashBpsIsFullDrop() public {
        vm.prank(owner);
        vm.expectRevert(abi.encodeWithSelector(PriceFeed.InvalidDropBps.selector, 10_000));
        feed.crash(10_000);
    }

    function test_RevertWhen_CrashWouldProduceZeroPrice() public {
        vm.prank(owner);
        feed.setPrice(1);

        vm.prank(owner);
        vm.expectRevert(PriceFeed.ZeroPrice.selector);
        feed.crash(9_999);
    }
}
