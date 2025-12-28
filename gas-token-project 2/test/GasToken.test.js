const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("GasToken", function () {
  let token, owner, user1;

  beforeEach(async () => {
    [owner, user1] = await ethers.getSigners();
    const GasToken = await ethers.getContractFactory("GasToken");
    token = await GasToken.deploy();
    await token.waitForDeployment();
  });

  it("should mint tokens correctly", async () => {
    await token.mint(owner.address, 1000);
    expect(await token.balanceOf(owner.address)).to.equal(1000);
  });

  it("should transfer tokens", async () => {
    await token.mint(owner.address, 1000);
    await token.transfer(user1.address, 300);

    expect(await token.balanceOf(user1.address)).to.equal(300);
  });

  it("should approve and transferFrom", async () => {
    await token.mint(owner.address, 1000);
    await token.approve(user1.address, 400);

    await token.connect(user1).transferFrom(
      owner.address,
      user1.address,
      400
    );

    expect(await token.balanceOf(user1.address)).to.equal(400);
  });

  it("should approve via permit", async () => {
    const value = 500;
    const deadline = Math.floor(Date.now() / 1000) + 3600;

    const nonce = await token.nonces(owner.address);
    const chainId = (await ethers.provider.getNetwork()).chainId;

    const domain = {
      name: "GasToken",
      version: "1",
      chainId,
      verifyingContract: await token.getAddress(),
    };

    const types = {
      Permit: [
        { name: "owner", type: "address" },
        { name: "spender", type: "address" },
        { name: "value", type: "uint256" },
        { name: "nonce", type: "uint256" },
        { name: "deadline", type: "uint256" },
      ],
    };

    const message = {
      owner: owner.address,
      spender: user1.address,
      value,
      nonce,
      deadline,
    };

    const signature = await owner.signTypedData(domain, types, message);
    const { v, r, s } = ethers.Signature.from(signature);

    await token.permit(owner.address, user1.address, value, deadline, v, r, s);

    expect(await token.allowance(owner.address, user1.address)).to.equal(value);
  });

  it("should create snapshot and track balances", async () => {
    await token.mint(owner.address, 1000);

    const snapshotId = await token.snapshot.staticCall();
    await token.snapshot();

    await token.transfer(user1.address, 400);

    const balanceAtSnapshot = await token.balanceOfAt(owner.address, snapshotId);
    expect(balanceAtSnapshot).to.equal(1000);
  });

  it("should burn tokens correctly", async () => {
    await token.mint(owner.address, 1000);
    await token.burn(300);

    expect(await token.balanceOf(owner.address)).to.equal(700);
  });
});
