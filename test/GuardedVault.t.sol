// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Test} from "forge-std/Test.sol";
import {AbstractCallback} from "@reactive/base/AbstractCallback.sol";
import {AbstractPayer} from "@reactive/base/AbstractPayer.sol";
import {IPayable} from "@reactive/interfaces/IPayable.sol";
import {GuardedVault} from "../contract/GuardedVault.sol";

contract RejectingReceiver {
    receive() external payable {
        revert("reject");
    }
}

contract GuardedVaultTest is Test {
    GuardedVault internal vault;

    address internal owner = makeAddr("owner");
    address internal user = makeAddr("user");
    address internal proxy = makeAddr("callbackProxy");
    address internal reactive = makeAddr("reactive");
    address internal stranger = makeAddr("stranger");

    function setUp() public {
        vault = new GuardedVault(IPayable(payable(proxy)), reactive, owner);
    }

    function test_ConstructorSetsInitialState() public view {
        assertEq(vault.owner(), owner);
        assertEq(address(vault._SERVICE_PROVIDER()), proxy);
        assertEq(vault._CALLBACK_SENDER(), reactive);
        assertFalse(vault.paused());
    }

    function test_DepositAndWithdraw() public {
        vm.deal(user, 2 ether);

        vm.prank(user);
        vm.expectEmit(true, false, false, true);
        emit GuardedVault.Deposited(user, 1 ether);
        vault.deposit{value: 1 ether}();

        assertEq(vault.balanceOf(user), 1 ether);
        assertEq(address(vault).balance, 1 ether);

        vm.prank(user);
        vm.expectEmit(true, false, false, true);
        emit GuardedVault.Withdrawn(user, 1 ether);
        vault.withdraw(1 ether);

        assertEq(vault.balanceOf(user), 0);
        assertEq(address(vault).balance, 0);
    }

    function testFuzz_DepositAndWithdraw(uint256 amount_) public {
        amount_ = bound(amount_, 1, 100 ether);
        vm.deal(user, amount_);

        vm.prank(user);
        vault.deposit{value: amount_}();
        vm.prank(user);
        vault.withdraw(amount_);

        assertEq(vault.balanceOf(user), 0);
        assertEq(address(vault).balance, 0);
    }

    function test_AuthorizedCallbackPausesVault() public {
        vm.prank(proxy);
        vm.expectEmit(false, false, false, true);
        emit GuardedVault.CircuitBroken(1_000 ether, 700 ether);
        vault.pause(reactive, 1_000 ether, 700 ether);

        assertTrue(vault.paused());
    }

    function test_PauseIsIdempotent() public {
        vm.prank(proxy);
        vault.pause(reactive, 1_000 ether, 700 ether);
        vm.prank(proxy);
        vault.pause(reactive, 700 ether, 500 ether);

        assertTrue(vault.paused());
    }

    function test_OwnerCanResume() public {
        vm.prank(proxy);
        vault.pause(reactive, 1_000 ether, 700 ether);

        vm.prank(owner);
        vm.expectEmit(false, false, false, false);
        emit GuardedVault.Resumed();
        vault.resume();

        assertFalse(vault.paused());
    }

    function test_RevertWhen_CallerIsNotCallbackProxy() public {
        vm.prank(stranger);
        vm.expectRevert(abi.encodeWithSelector(AbstractPayer.NotAuthorized.selector, stranger, proxy));
        vault.pause(reactive, 1_000 ether, 700 ether);
    }

    function test_RevertWhen_CallbackSenderIsWrong() public {
        vm.prank(proxy);
        vm.expectRevert(abi.encodeWithSelector(AbstractCallback.CallbackNotAuthorized.selector, stranger, reactive));
        vault.pause(stranger, 1_000 ether, 700 ether);
    }

    function test_RevertWhen_NonOwnerResumes() public {
        vm.prank(proxy);
        vault.pause(reactive, 1_000 ether, 700 ether);

        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, user));
        vault.resume();
    }

    function test_RevertWhen_ResumeWhileNotPaused() public {
        vm.prank(owner);
        vm.expectRevert(GuardedVault.NotPaused.selector);
        vault.resume();
    }

    function test_RevertWhen_DepositWhilePaused() public {
        vm.prank(proxy);
        vault.pause(reactive, 1_000 ether, 700 ether);

        vm.deal(user, 1 ether);
        vm.prank(user);
        vm.expectRevert(GuardedVault.VaultPaused.selector);
        vault.deposit{value: 1 ether}();
    }

    function test_RevertWhen_WithdrawWhilePaused() public {
        vm.deal(user, 1 ether);
        vm.prank(user);
        vault.deposit{value: 1 ether}();

        vm.prank(proxy);
        vault.pause(reactive, 1_000 ether, 700 ether);

        vm.prank(user);
        vm.expectRevert(GuardedVault.VaultPaused.selector);
        vault.withdraw(1 ether);
    }

    function test_RevertWhen_DepositIsZero() public {
        vm.prank(user);
        vm.expectRevert(GuardedVault.ZeroAmount.selector);
        vault.deposit();
    }

    function test_RevertWhen_WithdrawIsZero() public {
        vm.prank(user);
        vm.expectRevert(GuardedVault.ZeroAmount.selector);
        vault.withdraw(0);
    }

    function test_RevertWhen_WithdrawExceedsBalance() public {
        vm.prank(user);
        vm.expectRevert(abi.encodeWithSelector(GuardedVault.InsufficientBalance.selector, 0, 1 ether));
        vault.withdraw(1 ether);
    }

    function test_RevertWhen_WithdrawTransferFails() public {
        RejectingReceiver receiver = new RejectingReceiver();
        vm.deal(address(receiver), 1 ether);

        vm.prank(address(receiver));
        vault.deposit{value: 1 ether}();

        vm.prank(address(receiver));
        vm.expectRevert(GuardedVault.WithdrawFailed.selector);
        vault.withdraw(1 ether);
    }
}
