// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Test} from "forge-std/Test.sol";
import {Vm} from "forge-std/Vm.sol";
import {AbstractPayer} from "@reactive/base/AbstractPayer.sol";
import {IReactive} from "@reactive/interfaces/IReactive.sol";
import {ISystemContract} from "@reactive/interfaces/ISystemContract.sol";
import {ISubscriptionService} from "@reactive/interfaces/ISubscriptionService.sol";
import {IPayable} from "@reactive/interfaces/IPayable.sol";
import {CrashBreaker} from "../contract/CrashBreaker.sol";
import {GuardedVault} from "../contract/GuardedVault.sol";
import {PriceFeed} from "../contract/PriceFeed.sol";

contract SystemContractMock {
    receive() external payable {}

    function subscribe(uint256, address, uint256, uint256, uint256, uint256) external {}

    function requestCallbackV_1_0(ISystemContract.CallbackConfiguration_V_1_0 memory) external {}

    function debt(address) external pure returns (uint256) {
        return 0;
    }
}

contract CrashBreakerTest is Test {
    uint256 internal constant INITIAL_PRICE = 1_000 ether;
    uint256 internal constant DROP_BPS = 3_000;
    uint64 internal constant CALLBACK_GAS = 200_000;
    uint256 internal constant BASE_CHAIN_ID = 84_532;
    uint256 internal constant REACTIVE_IGNORE = 0xa65f96fc951c35ead38878e0f0b7a3c744a6f5ccc1476b313353ce31712313ad;
    bytes32 internal constant PRICE_UPDATED_TOPIC = keccak256("PriceUpdated(uint256,uint256)");
    address internal constant SYSTEM = 0x8888888888888888888888888888888888888888;

    PriceFeed internal feed;
    GuardedVault internal vault;
    CrashBreaker internal breaker;

    address internal owner = makeAddr("owner");
    address internal user = makeAddr("user");
    address internal proxy = makeAddr("callbackProxy");

    function setUp() public {
        SystemContractMock systemMock = new SystemContractMock();
        vm.etch(SYSTEM, address(systemMock).code);

        vm.prank(owner);
        feed = new PriceFeed(INITIAL_PRICE);

        uint64 nonce = vm.getNonce(address(this));
        address predictedBreaker = vm.computeCreateAddress(address(this), uint256(nonce + 1));

        vault = new GuardedVault(IPayable(payable(proxy)), predictedBreaker, owner);
        breaker = new CrashBreaker(address(feed), address(vault), INITIAL_PRICE, DROP_BPS, CALLBACK_GAS);

        assertEq(address(breaker), predictedBreaker);
    }

    function test_ConstructorSubscribesToPriceUpdated() public {
        address expectedVault = makeAddr("expectedVault");
        vm.expectCall(
            SYSTEM,
            abi.encodeWithSelector(
                ISubscriptionService.subscribe.selector,
                BASE_CHAIN_ID,
                address(feed),
                uint256(PRICE_UPDATED_TOPIC),
                REACTIVE_IGNORE,
                REACTIVE_IGNORE,
                REACTIVE_IGNORE
            )
        );

        new CrashBreaker(address(feed), expectedVault, INITIAL_PRICE, DROP_BPS, CALLBACK_GAS);
    }

    function test_ConstructorStoresConfiguration() public view {
        assertEq(breaker.priceFeed(), address(feed));
        assertEq(breaker.vault(), address(vault));
        assertEq(breaker.dropBps(), DROP_BPS);
        assertEq(breaker.callbackGasLimit(), CALLBACK_GAS);
        assertEq(breaker.lastPrice(), INITIAL_PRICE);
    }

    function test_ReactRecordsPriceWithoutCallbackAboveThreshold() public {
        uint256 newPrice = 701 ether;

        vm.expectEmit(false, false, false, true);
        emit CrashBreaker.PriceRecorded(newPrice);
        vm.expectCall(SYSTEM, _callbackData(address(vault), _pausePayload(INITIAL_PRICE, newPrice)), 0);

        vm.prank(SYSTEM);
        breaker.react(_priceLog(address(feed), 2, newPrice));

        assertEq(breaker.lastPrice(), newPrice);
    }

    function test_ReactRecordsPriceIncreaseWithoutCallback() public {
        uint256 newPrice = 1_200 ether;

        vm.expectCall(SYSTEM, _callbackData(address(vault), _pausePayload(INITIAL_PRICE, newPrice)), 0);

        vm.prank(SYSTEM);
        breaker.react(_priceLog(address(feed), 2, newPrice));

        assertEq(breaker.lastPrice(), newPrice);
    }

    function test_ReactRequestsCallbackAtThreshold() public {
        uint256 newPrice = 700 ether;

        vm.expectEmit(false, false, false, true);
        emit CrashBreaker.PriceRecorded(newPrice);
        vm.expectEmit(false, false, false, true);
        emit CrashBreaker.RuleTriggered(INITIAL_PRICE, newPrice, 700 ether);
        vm.expectCall(SYSTEM, _callbackData(address(vault), _pausePayload(INITIAL_PRICE, newPrice)));

        vm.prank(SYSTEM);
        breaker.react(_priceLog(address(feed), 2, newPrice));

        assertEq(breaker.lastPrice(), newPrice);
    }

    function test_ReactIgnoresUnrelatedLogs() public {
        IReactive.LogRecord memory wrongChain = _priceLog(address(feed), 2, 700 ether);
        wrongChain.chainId = 1;

        vm.prank(SYSTEM);
        breaker.react(wrongChain);
        assertEq(breaker.lastPrice(), INITIAL_PRICE);

        IReactive.LogRecord memory wrongContract = _priceLog(user, 2, 700 ether);

        vm.prank(SYSTEM);
        breaker.react(wrongContract);
        assertEq(breaker.lastPrice(), INITIAL_PRICE);

        IReactive.LogRecord memory wrongTopic = _priceLog(address(feed), 2, 700 ether);
        wrongTopic.topic0 = uint256(keccak256("Other(uint256)"));

        vm.prank(SYSTEM);
        breaker.react(wrongTopic);
        assertEq(breaker.lastPrice(), INITIAL_PRICE);
    }

    function test_RevertWhen_ReactIsNotCalledBySystem() public {
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(AbstractPayer.NotAuthorized.selector, user, SYSTEM));
        breaker.react(_priceLog(address(feed), 2, 700 ether));
    }

    function test_RevertWhen_PriceFeedIsZero() public {
        vm.expectRevert(CrashBreaker.InvalidPriceFeed.selector);
        new CrashBreaker(address(0), address(vault), INITIAL_PRICE, DROP_BPS, CALLBACK_GAS);
    }

    function test_RevertWhen_VaultIsZero() public {
        vm.expectRevert(CrashBreaker.InvalidVault.selector);
        new CrashBreaker(address(feed), address(0), INITIAL_PRICE, DROP_BPS, CALLBACK_GAS);
    }

    function test_RevertWhen_InitialPriceIsZero() public {
        vm.expectRevert(CrashBreaker.InvalidInitialPrice.selector);
        new CrashBreaker(address(feed), address(vault), 0, DROP_BPS, CALLBACK_GAS);
    }

    function test_RevertWhen_DropBpsIsZero() public {
        vm.expectRevert(abi.encodeWithSelector(CrashBreaker.InvalidDropBps.selector, 0));
        new CrashBreaker(address(feed), address(vault), INITIAL_PRICE, 0, CALLBACK_GAS);
    }

    function test_RevertWhen_DropBpsIsFullDrop() public {
        vm.expectRevert(abi.encodeWithSelector(CrashBreaker.InvalidDropBps.selector, 10_000));
        new CrashBreaker(address(feed), address(vault), INITIAL_PRICE, 10_000, CALLBACK_GAS);
    }

    function test_RevertWhen_CallbackGasIsBelowMinimum() public {
        vm.expectRevert(abi.encodeWithSelector(CrashBreaker.InvalidCallbackGasLimit.selector, 99_999));
        new CrashBreaker(address(feed), address(vault), INITIAL_PRICE, DROP_BPS, 99_999);
    }

    function test_RevertWhen_CallbackGasExceedsMaximum() public {
        vm.expectRevert(abi.encodeWithSelector(CrashBreaker.InvalidCallbackGasLimit.selector, 900_001));
        new CrashBreaker(address(feed), address(vault), INITIAL_PRICE, DROP_BPS, 900_001);
    }

    function test_FullLocalLoop() public {
        uint256 newPrice = 700 ether;

        vm.deal(user, 1 ether);
        vm.prank(user);
        vault.deposit{value: 1 ether}();

        vm.recordLogs();
        vm.prank(owner);
        feed.crash(DROP_BPS);

        Vm.Log[] memory logs = vm.getRecordedLogs();
        assertEq(logs.length, 1);

        vm.expectCall(SYSTEM, _callbackData(address(vault), _pausePayload(INITIAL_PRICE, newPrice)));

        vm.prank(SYSTEM);
        breaker.react(_toLogRecord(logs[0]));

        assertEq(breaker.lastPrice(), newPrice);
        assertFalse(vault.paused());

        vm.prank(proxy);
        vm.expectEmit(false, false, false, true);
        emit GuardedVault.CircuitBroken(INITIAL_PRICE, newPrice);
        vault.pause(address(breaker), INITIAL_PRICE, newPrice);

        assertTrue(vault.paused());

        vm.prank(user);
        vm.expectRevert(GuardedVault.VaultPaused.selector);
        vault.withdraw(1 ether);
    }

    function _priceLog(address emitter_, uint256 round_, uint256 price_)
        internal
        pure
        returns (IReactive.LogRecord memory record_)
    {
        record_.chainId = BASE_CHAIN_ID;
        record_.contractAddress = emitter_;
        record_.topic0 = uint256(PRICE_UPDATED_TOPIC);
        record_.topic1 = round_;
        record_.data = abi.encode(price_);
    }

    function _toLogRecord(Vm.Log memory log_) internal pure returns (IReactive.LogRecord memory record_) {
        record_.chainId = BASE_CHAIN_ID;
        record_.contractAddress = log_.emitter;
        record_.topic0 = uint256(log_.topics[0]);
        record_.topic1 = log_.topics.length > 1 ? uint256(log_.topics[1]) : 0;
        record_.topic2 = log_.topics.length > 2 ? uint256(log_.topics[2]) : 0;
        record_.topic3 = log_.topics.length > 3 ? uint256(log_.topics[3]) : 0;
        record_.data = log_.data;
    }

    function _pausePayload(uint256 previousPrice_, uint256 newPrice_) internal pure returns (bytes memory) {
        return abi.encodeWithSignature("pause(address,uint256,uint256)", address(0), previousPrice_, newPrice_);
    }

    function _callbackData(address recipient_, bytes memory payload_) internal pure returns (bytes memory) {
        ISystemContract.CallbackConfiguration_V_1_0 memory config = ISystemContract.CallbackConfiguration_V_1_0({
            chainId: BASE_CHAIN_ID,
            recipient: recipient_,
            gasLimit: CALLBACK_GAS,
            payload: payload_
        });

        return abi.encodeWithSelector(ISystemContract.requestCallbackV_1_0.selector, config);
    }
}
