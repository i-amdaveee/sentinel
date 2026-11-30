// SPDX-License-Identifier: MIT
pragma solidity ^0.8.29;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {AbstractCallback} from "@reactive/base/AbstractCallback.sol";
import {IPayable} from "@reactive/interfaces/IPayable.sol";

contract GuardedVault is AbstractCallback, Ownable, ReentrancyGuard {
    mapping(address => uint256) public balanceOf;

    bool public paused;

    event CircuitBroken(uint256 previousPrice, uint256 newPrice);
    event Resumed();
    event Deposited(address indexed account, uint256 amount);
    event Withdrawn(address indexed account, uint256 amount);

    error VaultPaused();
    error NotPaused();
    error ZeroAmount();
    error InsufficientBalance(uint256 available, uint256 required);
    error WithdrawFailed();

    constructor(IPayable callbackProxy_, address callbackSender_, address initialOwner_)
        AbstractCallback(callbackProxy_, callbackSender_)
        Ownable(initialOwner_)
    {}

    function pause(address reactiveSender_, uint256 previousPrice_, uint256 newPrice_)
        external
        onlyServiceProvider
        onlyCallbackSender(reactiveSender_)
    {
        if (paused) return;
        paused = true;
        emit CircuitBroken(previousPrice_, newPrice_);
    }

    function resume() external onlyOwner {
        if (!paused) revert NotPaused();
        paused = false;
        emit Resumed();
    }

    function deposit() external payable {
        if (paused) revert VaultPaused();
        if (msg.value == 0) revert ZeroAmount();
        balanceOf[msg.sender] += msg.value;
        emit Deposited(msg.sender, msg.value);
    }

    function withdraw(uint256 amount_) external nonReentrant {
        if (paused) revert VaultPaused();
        if (amount_ == 0) revert ZeroAmount();
        uint256 available = balanceOf[msg.sender];
        if (available < amount_) revert InsufficientBalance(available, amount_);
        balanceOf[msg.sender] = available - amount_;
        (bool success,) = payable(msg.sender).call{value: amount_}(new bytes(0));
        if (!success) revert WithdrawFailed();
        emit Withdrawn(msg.sender, amount_);
    }
}
