async function main() {
  const Token = await ethers.getContractFactory("AirdropToken");
  const token = await Token.deploy(1000000);
  await token.waitForDeployment();

  const Airdrop = await ethers.getContractFactory("AirdropManager");
  const airdrop = await Airdrop.deploy(token.target);
  await airdrop.waitForDeployment();

  console.log("Token:", token.target);
  console.log("Airdrop:", airdrop.target);
}

main();