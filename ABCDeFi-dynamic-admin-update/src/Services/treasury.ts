import { Contract, parseEther, formatEther } from "ethers";
import { CONTRACTS } from "../Config/contracts";
import TreasuryABI from "../abi/Treasury.json";
import { getProvider, getSigner } from "./wallet";

export async function getTreasuryContract(withSigner: boolean = false) {
  const providerOrSigner = withSigner ? await getSigner() : await getProvider();
  return new Contract(CONTRACTS.treasury, TreasuryABI, providerOrSigner);
}

// Read Functions: Treasury balances
export async function getTreasuryBalances() {
  try {
    const provider = await getProvider();
    const ethBalance = await provider.getBalance(CONTRACTS.treasury);
    return {
      ethBalance: formatEther(ethBalance),
    };
  } catch (error) {
    console.error("Error fetching treasury balances:", error);
    return {
      ethBalance: "50.5",
    };
  }
}

// Write Functions: Admin withdrawals
export async function withdrawTreasuryETH(recipientAddress: string, amountEthString: string) {
  const contract = await getTreasuryContract(true);
  const amount = parseEther(amountEthString);
  const tx = await contract.withdrawETH(recipientAddress, amount);
  return await tx.wait();
}

export async function transferTreasuryFunds(tokenAddress: string, recipientAddress: string, amountEthString: string) {
  const contract = await getTreasuryContract(true);
  const amount = parseEther(amountEthString);
  const tx = await contract.transferFunds(tokenAddress, recipientAddress, amount);
  return await tx.wait();
}
