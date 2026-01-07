const { expect } = require("chai");

describe("Airdrop Campaign Manager", function () {
  let token, airdrop, owner, addr1, addr2;

  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("AirdropToken");
    token = await Token.deploy(1000000);

    const Airdrop = await ethers.getContractFactory("AirdropManager");
    airdrop = await Airdrop.deploy(token.address);

    await token.transfer(
      airdrop.address,
      ethers.parseEther("500")
    );
  });

  it("Should airdrop tokens correctly", async function () {
    await airdrop.airdrop(
      [addr1.address, addr2.address],
      [ethers.parseEther("10"), ethers.parseEther("20")]
    );

    expect(await token.balanceOf(addr1.address))
      .to.equal(ethers.parseEther("10"));
  });
});