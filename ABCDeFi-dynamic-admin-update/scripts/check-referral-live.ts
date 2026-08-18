import { network } from "hardhat";

async function main() {
  const { ethers } = await network.connect();
  const [wallet] = await ethers.getSigners();

  const referralAddress =
    "0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1";

  const referral = new ethers.Contract(
    referralAddress,
    [
      "function getReferralStats(address) view returns (uint256 count,uint256 rewards)",
      "function getReferrer(address) view returns (address)"
    ],
    wallet
  );

  console.log("Wallet:", wallet.address);
  console.log("Referral:", referralAddress);

  try {
    const stats = await referral.getReferralStats(wallet.address);
    const referrer = await referral.getReferrer(wallet.address);

    console.log("Referral count:", stats.count.toString());

    console.log(
      "Referral rewards:",
      ethers.formatEther(stats.rewards),
      "ABCD"
    );

    console.log("Referrer:", referrer);
  } catch (error) {
    console.error("Referral contract call FAILED:");
    console.error(error);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
