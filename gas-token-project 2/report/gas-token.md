1. Introduction

Blockchain-based applications rely heavily on fungible tokens for payments, governance, and incentives. The ERC-20 standard is widely adopted but often lacks advanced features such as gasless approvals and historical balance tracking. This project focuses on designing and implementing a gas-optimized ERC-20 token that extends the standard with EIP-2612 Permit and Snapshot functionality, while maintaining efficiency and security.

The goal of this project is to build a production-ready ERC-20 token using Solidity, Hardhat, and Ethers.js, with special attention to gas optimization and clean contract architecture.

2. Objectives

The main objectives of this project are:

Implement a fully compliant ERC-20 token.

Add EIP-2612 Permit for gasless approvals.

Implement Snapshot functionality to track historical balances.

Optimize gas usage using best practices.

Write complete automated tests using Hardhat and Ethers.js.

Generate gas usage reports using hardhat-gas-reporter.

3. Technology Stack

| Component             | Technology            |
| --------------------- | --------------------- |
| Smart Contracts       | Solidity ^0.8.20      |
| Development Framework | Hardhat               |
| Testing               | Mocha + Chai          |
| Ethereum Library      | Ethers.js (v6)        |
| Gas Reporting         | hardhat-gas-reporter  |
| Network               | Hardhat Local Network |


4. System Architecture
4.1 Smart Contract Overview

The project contains a single main contract:

GasToken.sol

Key components:

ERC-20 core functionality

Permit (EIP-2612)

Snapshot system

Mint and Burn support

Gas-optimized logic

5. Core Features
5.1 ERC-20 Implementation

Implements all standard ERC-20 functions:

transfer

approve

transferFrom

balanceOf

totalSupply

5.2 EIP-2612 Permit (Gasless Approval)

Allows token holders to approve spending without sending a transaction, using off-chain signatures.

Benefits:

Saves gas for users

Enables meta-transactions

Improves UX in DeFi applications

Implemented using:

EIP-712 typed structured data

nonces mapping

Domain separator

5.3 Snapshot Mechanism

The snapshot feature allows querying balances at a specific historical block.

Implemented using:

Incrementing snapshot IDs

Lazy snapshot storage (only when balances change)

Efficient storage mappings

Functions:

snapshot()

balanceOfAt(address, snapshotId)

totalSupplyAt(snapshotId)

5.4 Minting and Burning

mint(address, amount) – creates new tokens

burn(amount) – destroys tokens from caller’s balance

Updates total supply and emits standard ERC-20 events

6. Gas Optimization Techniques

The contract applies multiple gas-saving strategies:
| Optimization           | Description                         |
| ---------------------- | ----------------------------------- |
| `unchecked` arithmetic | Skips overflow checks where safe    |
| Cached storage reads   | Reduces repeated SLOADs             |
| Custom errors          | Cheaper than revert strings         |
| Minimal state writes   | Snapshot updates only when required |
| No redundant storage   | Efficient mappings used             |


7. Testing Strategy
Test Files:

GasToken.test.js

Permit.test.js

Snapshot.test.js

MintBurn.test.js

Covered Scenarios:

Token transfers

Allowance & approvals

Permit signature validation

Snapshot correctness

Minting and burning

Edge cases (insufficient balance, invalid approvals)

All tests pass successfully.


8. Gas Usage Report

Sample gas usage (Hardhat Gas Reporter):

| Function | Avg Gas Used |
| -------- | ------------ |
| transfer | ~52,000      |
| approve  | ~46,000      |
| permit   | ~77,000      |
| mint     | ~69,000      |
| burn     | ~34,000      |
| snapshot | ~69,000      |


9. Conclusion

This project successfully demonstrates the design and implementation of a modern ERC-20 token with advanced features such as:

Gasless approvals via EIP-2612

Historical balance snapshots

Optimized execution costs

Fully tested smart contract system

The implementation follows best practices for security, efficiency, and maintainability, making it suitable for real-world decentralized applications.

10. Future Enhancements

Role-based access control (e.g., OpenZeppelin AccessControl)

Pausable transfers

Upgradeable proxy support

Integration with front-end UI