import { network } from "hardhat";

async function main() {
  const { ethers } = await network.connect();
  const [wallet] = await ethers.getSigners();

  const stakingAddress =
    "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9";

  const staking = new ethers.Contract(
    stakingAddress,
    [
      "function getStakes(address) view returns (tuple(uint256 amount,uint256 startTime,uint256 lockDuration,uint256 rewardMultiplierBps,uint256 lastClaimTime,bool withdrawn)[])",
      "function calculateRewards(address,uint256) view returns (uint256)"
    ],
    wallet
  );

  console.log("Wallet:", wallet.address);
  console.log("Staking contract:", stakingAddress);

  const stakes = await staking.getStakes(wallet.address);

  console.log("Number of stakes:", stakes.length);

  let totalStaked = 0n;
  let totalRewards = 0n;

  for (let i = 0; i < stakes.length; i++) {
    const stake = stakes[i];

    console.log(`\nStake #${i}`);
    console.log("Amount:", ethers.formatEther(stake.amount));
    console.log("Lock duration:", stake.lockDuration.toString());
    console.log("Withdrawn:", stake.withdrawn);

    if (!stake.withdrawn) {
      totalStaked += BigInt(stake.amount);

      try {
        const reward = await staking.calculateRewards(
          wallet.address,
          i
        );

        totalRewards += BigInt(reward);

        console.log(
          "Reward:",
          ethers.formatEther(reward)
        );
      } catch (error) {
        console.log("Reward calculation failed:", error);
      }
    }
  }

  console.log("\n==============================");
  console.log(
    "TOTAL STAKED:",
    ethers.formatEther(totalStaked),
    "ABCD"
  );
  console.log(
    "TOTAL REWARDS:",
    ethers.formatEther(totalRewards),
    "ABCD"
  );
  console.log("==============================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
