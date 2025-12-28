const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Snapshot", function () {
  let token, owner, user;

  beforeEach(async () => {
    [owner, user] = await ethers.getSigners();
    const GasToken = await ethers.getContractFactory("GasToken");
    token = await GasToken.deploy();
    await token.waitForDeployment();
  });

    it("should create snapshot and track balances", async () => {
    await token.mint(owner.address, 1000);

    const snapshotId = await token.snapshot.staticCall();
    await token.snapshot(); 

    await token.transfer(user.address, 400);

    const balanceAtSnapshot = await token.balanceOfAt(owner.address, snapshotId);
    expect(balanceAtSnapshot).to.equal(1000);
    });

});            