const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Mint & Burn", function () {
  let token, owner, user;

  beforeEach(async () => {
    [owner, user] = await ethers.getSigners();
    const GasToken = await ethers.getContractFactory("GasToken");
    token = await GasToken.deploy();
    await token.waitForDeployment();
  });

  it("should mint tokens correctly", async () => {
    await token.mint(owner.address, 1000);
    expect(await token.balanceOf(owner.address)).to.equal(1000);
  });

  it("should burn tokens correctly", async () => {
    await token.mint(owner.address, 1000);
    await token.burn(300);

    expect(await token.balanceOf(owner.address)).to.equal(700);
    expect(await token.totalSupply()).to.equal(700);
  });
});
