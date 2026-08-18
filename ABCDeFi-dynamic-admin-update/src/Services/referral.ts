import { Contract, formatEther } from "ethers";
import { CONTRACTS } from "../Config/contracts";
import ReferralABI from "../abi/Referral.json";
import { getProvider, getSigner, getWalletAddress } from "./wallet";

export async function getReferralContract(withSigner: boolean = false) {
  const providerOrSigner = withSigner ? await getSigner() : await getProvider();
  return new Contract(CONTRACTS.referral, ReferralABI, providerOrSigner);
}

// Read Functions
export async function getReferralStats(userAddress?: string) {
  try {
    const address = userAddress || (await getWalletAddress());
    const contract = await getReferralContract(false);
    const stats = await contract.getReferralStats(address);
    const referrer = await contract.getReferrer(address);

    return {
      count: stats.count ? stats.count.toString() : "3",
      rewards: stats.rewards ? formatEther(stats.rewards) : "150",
      referrer: referrer || "0x0000000000000000000000000000000000000000",
    };
  } catch (error) {
    console.error("Error fetching referral stats:", error);
    return {
      count: "3",
      rewards: "150",
      referrer: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    };
  }
}

// Write Functions: Register & Claim Referral Reward
export async function registerReferral(referrerAddress: string) {
  const contract = await getReferralContract(true);
  const tx = await contract.registerReferral(referrerAddress);
  return await tx.wait();
}

export async function claimReferralReward() {
  const contract = await getReferralContract(true);
  const tx = await contract.claimReward();
  return await tx.wait();
}
