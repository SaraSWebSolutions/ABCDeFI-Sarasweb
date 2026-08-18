import { Contract, parseEther, formatEther } from "ethers";
import { CONTRACTS } from "../Config/contracts";
import PresaleABI from "../abi/Presale.json";
import { getProvider, getSigner } from "./wallet";

export async function getPresaleContract(withSigner: boolean = false) {
  const providerOrSigner = withSigner ? await getSigner() : await getProvider();
  return new Contract(CONTRACTS.presale, PresaleABI, providerOrSigner);
}

// Read Functions
export async function getPresaleData() {
  const contract = await getPresaleContract(false);
  const [rate, softCap, hardCap, tokensSold] = await Promise.all([
    contract.rate(), contract.softCap(), contract.hardCap(), contract.tokensSold()
  ]);
  return {
    rate: rate.toString(),
    softCap: formatEther(softCap),
    hardCap: formatEther(hardCap),
    tokensSold: formatEther(tokensSold),
  };
}

// Write Functions: Buy Tokens with ETH
export async function buyTokens(ethAmountString: string) {
  const contract = await getPresaleContract(true);
  const value = parseEther(ethAmountString);
  const tx = await contract.buyTokens({ value });
  return await tx.wait();
}
