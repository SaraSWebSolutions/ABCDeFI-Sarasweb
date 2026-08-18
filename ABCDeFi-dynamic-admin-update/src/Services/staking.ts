import { Contract, parseEther, formatEther } from "ethers";
import { CONTRACTS } from "../Config/contracts";
import StakingABI from "../abi/Staking.json";
import { getProvider, getSigner, getWalletAddress } from "./wallet";

export async function getStakingContract(withSigner: boolean = false) {
  const providerOrSigner = withSigner ? await getSigner() : await getProvider();
  return new Contract(CONTRACTS.staking, StakingABI, providerOrSigner);
}

// Read Functions
export async function getStakingInfo(userAddress?: string) {
  const address = userAddress || (await getWalletAddress());

  if (!address) {
    throw new Error("Wallet address is not available");
  }

  const contract = await getStakingContract(false);
  const stakes: any[] = await contract.getStakes(address);

  let totalActiveStaked = 0n;
  let totalRewards = 0n;

  for (let i = 0; i < stakes.length; i++) {
    if (!stakes[i].withdrawn) {
      totalActiveStaked += BigInt(stakes[i].amount || 0);
      try {
        const reward = await contract.calculateRewards(address, i);
        totalRewards += BigInt(reward || 0);
      } catch {
        // ignore individual reward calc error if any
      }
    }
  }

  return {
    stakedAmount: formatEther(totalActiveStaked),
    rewards: formatEther(totalRewards),
    totalStaked: formatEther(totalActiveStaked),
    stakes,
  };
}

// Write Functions: Stake, Claim, Withdraw
export async function stakeTokens(
  amountString: string,
  lockDurationSeconds: number = 0
) {
  const contract = await getStakingContract(true);
  const amount = parseEther(amountString);
  const tx = await contract.stake(amount, lockDurationSeconds);
  return await tx.wait();
}

export async function claimStakingRewards(stakeIndex: number = 0) {
  const contract = await getStakingContract(true);
  const tx = await contract.claimRewards(stakeIndex);
  return await tx.wait();
}

export async function withdrawStake(stakeIndex: number = 0) {
  const contract = await getStakingContract(true);
  const tx = await contract.withdraw(stakeIndex);
  return await tx.wait();
}
