import { network } from "hardhat";

async function main() {
  const { ethers } = await network.connect();
  const [wallet] = await ethers.getSigners();

  const stakingAddress = "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9";
  const vestingAddress = "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
  const referralAddress = "0x959922bE3CAee4b8Cd9a407cc3ac1C251C2007B1";

  const staking = await ethers.getContractAt("StakingPool", stakingAddress);
  const vesting = await ethers.getContractAt("TokenVesting", vestingAddress);
  const referral = await ethers.getContractAt("ReferralManager", referralAddress);

  console.log("Wallet:", wallet.address);

  try {
    const stakes = await staking.getStakes(wallet.address);
    let totalStaked = 0n;
    for (let i = 0; i < stakes.length; i++) {
      if (!stakes[i].withdrawn) {
        totalStaked += BigInt(stakes[i].amount);
      }
    }
    console.log("Stakes count:", stakes.length);
    console.log("Active Staked:", ethers.formatEther(totalStaked));
  } catch (error) {
    console.log("Staking contract call FAILED:", error);
  }

  try {
    const vestingInfo = await vesting.getVestingScheduleByAddress(wallet.address);

    console.log("Vesting total:", ethers.formatEther(vestingInfo.amountTotal));
    console.log("Vesting released:", ethers.formatEther(vestingInfo.released));
    console.log("Vesting releasable:", ethers.formatEther(vestingInfo.releasable));
  } catch (error) {
    console.log("Vesting contract call FAILED");
    console.log(error);
  }

  try {
    const referralInfo = await referral.getReferralStats(wallet.address);
    const referrer = await referral.getReferrer(wallet.address);

    console.log("Referral count:", referralInfo.count.toString());
    console.log("Referral rewards:", ethers.formatEther(referralInfo.rewards));
    console.log("Referrer:", referrer);
  } catch (error) {
    console.log("Referral contract call FAILED");
    console.log(error);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
