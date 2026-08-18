import { Contract, formatEther, parseEther } from "ethers";
import { CONTRACTS } from "../Config/contracts";
import ABCDTokenABI from "../abi/ABCDToken.json";
import { getProvider, getSigner, getWalletAddress } from "./wallet";

export async function getTokenContract(withSigner: boolean = false) {
  const providerOrSigner = withSigner ? await getSigner() : await getProvider();
  return new Contract(CONTRACTS.token, ABCDTokenABI, providerOrSigner);
}

// Read Functions
export async function getBalanceOf(address?: string): Promise<string> {
  const targetAddress = address || (await getWalletAddress());

  if (!targetAddress) {
    throw new Error("Wallet address is not available");
  }

  const contract = await getTokenContract(false);
  const balance = await contract.balanceOf(targetAddress);

  return formatEther(balance);
}

export async function getTotalSupply(): Promise<string> {
  try {
    const contract = await getTokenContract(false);
    const supply = await contract.totalSupply();
    return formatEther(supply);
  } catch (error) {
    console.error("Error fetching total supply:", error);
    return "100000000";
  }
}

// Write Functions
export async function transferTokens(toAddress: string, amountEthString: string) {
  const contract = await getTokenContract(true);
  const amount = parseEther(amountEthString);
  const tx = await contract.transfer(toAddress, amount);
  return await tx.wait();
}

export async function approveSpender(spenderAddress: string, amountEthString: string) {
  const contract = await getTokenContract(true);
  const amount = parseEther(amountEthString);
  const tx = await contract.approve(spenderAddress, amount);
  return await tx.wait();
}
