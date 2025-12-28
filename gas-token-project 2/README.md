# Sample Hardhat Project

This project demonstrates a basic Hardhat use case. It comes with a sample contract, a test for that contract, and a Hardhat Ignition module that deploys that contract.

Try running some of the following tasks:

```shell
npx hardhat help
npx hardhat test
REPORT_GAS=true npx hardhat test
npx hardhat node
npx hardhat ignition deploy ./ignition/modules/Lock.js
```


GasToken is a gas-optimized ERC-20 token built using Solidity.
It includes advanced features like EIP-2612 Permit, Snapshot support, and mint/burn functionality, while maintaining efficient gas usage.

✨ Features

✅ ERC-20 standard compliance

✅ EIP-2612 Permit (gasless approvals)

✅ Snapshot functionality for historical balances

✅ Mint & Burn support

✅ Gas-optimized logic

✅ Fully tested using Hardhat

🧱 Tech Stack

Solidity 0.8.20

Hardhat

Ethers.js (v6)

Mocha / Chai

hardhat-gas-reporter

🧪 Tested Features

Token transfer

Approvals & transferFrom

Permit signature validation

Snapshot creation & balance tracking

Minting & burning

📊 Gas Optimization Highlights

Custom errors instead of revert strings

Minimal storage reads/writes

Lazy snapshot storage

Unchecked arithmetic where safe