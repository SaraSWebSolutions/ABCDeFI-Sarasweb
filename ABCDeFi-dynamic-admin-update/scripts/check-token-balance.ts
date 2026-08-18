import { network } from "hardhat";

async function main() {
  const { ethers } = await network.connect();

  const [signer] = await ethers.getSigners();

  console.log("Wallet:", signer.address);

  const token = await ethers.getContractAt(
    "ABCDToken",
    "0x5FbDB2315678afecb367f032d93F642f64180aa3"
  );

  const symbol = await token.symbol();
  const balance = await token.balanceOf(signer.address);

  console.log("Token:", symbol);
  console.log("Raw balance:", balance.toString());
  console.log("ABCD balance:", ethers.formatEther(balance));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
