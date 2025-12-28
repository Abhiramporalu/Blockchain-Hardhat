const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Permit (EIP-2612)", function () {
  let token, owner, spender;

  beforeEach(async () => {
    [owner, spender] = await ethers.getSigners();
    const GasToken = await ethers.getContractFactory("GasToken");
    token = await GasToken.deploy();
    await token.waitForDeployment();
  });

  it("should approve allowance using permit", async () => {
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
      spender: spender.address,
      value,
      nonce,
      deadline,
    };

    const signature = await owner.signTypedData(domain, types, message);
    const { v, r, s } = ethers.Signature.from(signature);

    await token.permit(owner.address, spender.address, value, deadline, v, r, s);

    expect(await token.allowance(owner.address, spender.address)).to.equal(value);
  });
});
