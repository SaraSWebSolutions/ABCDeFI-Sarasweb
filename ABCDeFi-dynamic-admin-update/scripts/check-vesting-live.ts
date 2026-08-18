import { network } from "hardhat";

async function main() {
  const { ethers } = await network.connect();
  const [wallet] = await ethers.getSigners();

  const vestingAddress =
    "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";

  const vesting = await ethers.getContractAt("TokenVesting", vestingAddress);

  console.log("Wallet:", wallet.address);
  console.log("Vesting:", vestingAddress);

  const count = await vesting.getVestingSchedulesCountByBeneficiary(
    wallet.address
  );

  console.log("Number of schedules:", count.toString());

  let total = 0n;
  let released = 0n;
  let releasable = 0n;

  for (let i = 0n; i < count; i++) {
    const schedule =
      await vesting.getVestingScheduleByAddressAndIndex(
        wallet.address,
        i
      );

    console.log(`\nSchedule #${i}`);
    console.log("Initialized:", schedule.initialized);
    console.log("Revoked:", schedule.revoked);
    console.log(
      "Total:",
      ethers.formatEther(schedule.amountTotal),
      "ABCD"
    );
    console.log(
      "Released:",
      ethers.formatEther(schedule.released),
      "ABCD"
    );

    if (!schedule.initialized || schedule.revoked) {
      continue;
    }

    total += BigInt(schedule.amountTotal);
    released += BigInt(schedule.released);

    const scheduleId =
      await vesting.computeVestingScheduleIdForAddressAndIndex(
        wallet.address,
        i
      );

    const amount =
      await vesting.computeReleasableAmount(scheduleId);

    console.log(
      "Releasable:",
      ethers.formatEther(amount),
      "ABCD"
    );

    releasable += BigInt(amount);
  }

  console.log("\n==============================");
  console.log(
    "TOTAL VESTED:",
    ethers.formatEther(total),
    "ABCD"
  );
  console.log(
    "TOTAL RELEASED:",
    ethers.formatEther(released),
    "ABCD"
  );
  console.log(
    "TOTAL RELEASABLE:",
    ethers.formatEther(releasable),
    "ABCD"
  );
  console.log("==============================");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
