import { Contract, formatEther } from "ethers";
import { CONTRACTS } from "../Config/contracts";
import TokenVestingABI from "../abi/TokenVesting.json";
import { getProvider, getSigner, getWalletAddress } from "./wallet";

export async function getVestingContract(withSigner: boolean = false) {
  const providerOrSigner = withSigner
    ? await getSigner()
    : await getProvider();

  return new Contract(
    CONTRACTS.vesting,
    TokenVestingABI,
    providerOrSigner
  );
}

// Read Functions
export async function getVestingSchedule(userAddress?: string) {
  const address = userAddress || (await getWalletAddress());

  if (!address) {
    throw new Error("Wallet address is not available");
  }

  const contract = await getVestingContract(false);

  const count = await contract.getVestingSchedulesCountByBeneficiary(
    address
  );

  let totalAmount = 0n;
  let released = 0n;
  let releasable = 0n;

  for (let i = 0n; i < count; i++) {
    const schedule =
      await contract.getVestingScheduleByAddressAndIndex(
        address,
        i
      );

    if (!schedule.initialized || schedule.revoked) {
      continue;
    }

    totalAmount += BigInt(schedule.amountTotal);
    released += BigInt(schedule.released);

    const scheduleId =
      await contract.computeVestingScheduleIdForAddressAndIndex(
        address,
        i
      );

    const releasableAmount =
      await contract.computeReleasableAmount(scheduleId);

    releasable += BigInt(releasableAmount);
  }

  return {
    totalAmount: formatEther(totalAmount),
    released: formatEther(released),
    releasable: formatEther(releasable),
  };
}

// Write Function: Claim Vested Tokens
export async function claimVestedTokens(scheduleId: string) {
  const contract = await getVestingContract(true);

  const tx = await contract.release(scheduleId);

  return await tx.wait();
}
