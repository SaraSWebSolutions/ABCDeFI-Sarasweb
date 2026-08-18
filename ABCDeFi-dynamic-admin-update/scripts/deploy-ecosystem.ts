import "dotenv/config";
import { network } from "hardhat";
import { ethers } from "ethers";
import fs from "node:fs";
import path from "node:path";

async function main() {
  const { ethers: hh } = await network.connect();
  const signers = await hh.getSigners();
  const deployer = signers[0];
  const networkInfoEarly = await hh.provider.getNetwork();
  const chainIdEarly = Number(networkInfoEarly.chainId);
  const isLocal = chainIdEarly === 31337;
  const walletFromEnvOrLocal = (envName: string, localIndex: number) => {
    const configured = process.env[envName];
    if (configured) return configured;
    if (isLocal && signers[localIndex]?.address) return signers[localIndex].address;
    throw new Error(`Missing ${envName}. For public networks, every treasury/allocation wallet must be explicitly configured.`);
  };
  const wallets = {
    founder: walletFromEnvOrLocal('FOUNDER_WALLET', 1),
    ico: walletFromEnvOrLocal('ICO_WALLET', 2),
    marketing: walletFromEnvOrLocal('MARKETING_WALLET', 3),
    finance: walletFromEnvOrLocal('FINANCE_WALLET', 4),
    advisor: walletFromEnvOrLocal('ADVISOR_WALLET', 5),
    reserve: walletFromEnvOrLocal('RESERVE_WALLET', 6),
    contingency: walletFromEnvOrLocal('CONTINGENCY_WALLET', 7),
  };

  const deployed: Record<string, { address: string; args: unknown[] }> = {};
  const deploy = async (name: string, args: unknown[] = []): Promise<any> => {
    const factory = await hh.getContractFactory(name);
    const contract = await factory.deploy(...args);
    await contract.waitForDeployment();
    const address = await contract.getAddress();
    deployed[name] = { address, args };
    console.log(`✓ ${name}: ${address}`);
    return contract;
  };

  console.log("ABCDeFi canonical ecosystem deployment");
  console.log(`Deployer: ${deployer.address}`);

  // Core token. The whitepaper specifies 1 quadrillion ABCD total supply.
  const token = await deploy("ABCDToken", [
    wallets.founder, wallets.ico, wallets.marketing, wallets.finance,
    wallets.advisor, wallets.reserve, wallets.contingency,
  ]);
  const tokenAddress = deployed.ABCDToken.address;

  // Treasury uses the explicit 8-way split defined by the canonical Treasury.sol.
  const treasury = await deploy("Treasury", [[
    wallets.finance,       // devWallet
    wallets.reserve,       // liquidityVault
    wallets.marketing,     // marketingVault
    wallets.finance,       // contractsVault
    wallets.founder,       // communityVault
    wallets.advisor,       // educationVault
    wallets.contingency,   // contingencyVault
    wallets.reserve,       // reserveVault
  ], deployer.address]);
  const treasuryAddress = deployed.Treasury.address;

  const vesting = await deploy("TokenVesting", [tokenAddress, deployer.address]);
  const vestingAddress = deployed.TokenVesting.address;

  const presale = await deploy("Presale", [
    tokenAddress,
    treasuryAddress,
    ethers.parseUnits("1000", 18),
    ethers.parseEther("10"),
    ethers.parseEther("100"),
    ethers.parseEther("0.1"),
    ethers.parseEther("10"),
    deployer.address,
  ]);
  const presaleAddress = deployed.Presale.address;

  const staking = await deploy("StakingPool", [tokenAddress, deployer.address]);
  const stakingAddress = deployed.StakingPool.address;

  // Generic collateralized ABCD pool. ETH LTV is configured in LendingPool to 35%, matching the whitepaper.
  const tokenRatePerETH = ethers.parseUnits(process.env.TOKEN_RATE_PER_ETH || "1000", 18);
  const lending = await deploy("LendingPool", [tokenAddress, tokenRatePerETH, deployer.address]);
  const lendingAddress = deployed.LendingPool.address;

  const collateralVault = await deploy("CollateralVault", [deployer.address]);
  const collateralVaultAddress = deployed.CollateralVault.address;

  // Canonical P2P loan path: LoanMarketplace -> LoanManager -> EMIManager.
  const loanManager = await deploy("LoanManager", [deployer.address]);
  const loanManagerAddress = deployed.LoanManager.address;
  const loanMarketplace = await deploy("LoanMarketplace", [deployer.address, tokenAddress, loanManagerAddress, collateralVaultAddress]);
  const loanMarketplaceAddress = deployed.LoanMarketplace.address;
  const emiManager = await deploy("EMIManager", [deployer.address, tokenAddress, loanManagerAddress, loanMarketplaceAddress]);
  const emiManagerAddress = deployed.EMIManager.address;

  // Liquidation engine settles collateral held by LendingPool atomically.
  const liquidation = await deploy("Liquidation", [
    lendingAddress,
    tokenAddress,
    treasuryAddress,
    tokenRatePerETH,
    deployer.address,
  ]);
  const liquidationAddress = deployed.Liquidation.address;

  const nftMarketplace = await deploy("NFTMarketplace", [treasuryAddress, deployer.address]);
  const nftMarketplaceAddress = deployed.NFTMarketplace.address;
  const participantNFT = await deploy("ParticipantNFT", [deployer.address]);
  const reputationNFT = await deploy("ReputationNFT", [deployer.address]);
  const guruNFT = await deploy("GuruNFT", [deployer.address]);
  const loanNFT = await deploy("LoanNFT", [loanMarketplaceAddress]);
  const referralManager = await deploy("ReferralManager", [tokenAddress, wallets.reserve]);
  const bonusEngine = await deploy("BonusEngine", [tokenAddress, wallets.reserve]);
  const bonusManager = await deploy("BonusManager", [deployer.address]);

  // --------------------------- Protocol wiring ---------------------------
  const WITHDRAWER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("WITHDRAWER_ROLE"));
  const LIQUIDATOR_ROLE = ethers.keccak256(ethers.toUtf8Bytes("LIQUIDATOR_ROLE"));
  const LOAN_OPERATOR_ROLE = ethers.keccak256(ethers.toUtf8Bytes("LOAN_OPERATOR_ROLE"));
  const MINTER_NFT_ROLE = ethers.keccak256(ethers.toUtf8Bytes("MINTER_NFT_ROLE"));
  const VAULT_OPERATOR_ROLE = ethers.keccak256(ethers.toUtf8Bytes("VAULT_OPERATOR_ROLE"));
  const MARKETPLACE_EMI_OPERATOR_ROLE = ethers.keccak256(ethers.toUtf8Bytes("EMI_OPERATOR_ROLE"));

  await (await token.setTreasury(treasuryAddress)).wait();
  await (await treasury.grantRole(WITHDRAWER_ROLE, deployer.address)).wait();
  await (await lending.grantRole(LIQUIDATOR_ROLE, liquidationAddress)).wait();
  await (await loanManager.grantRole(LOAN_OPERATOR_ROLE, loanMarketplaceAddress)).wait();
  await (await loanManager.grantRole(LOAN_OPERATOR_ROLE, emiManagerAddress)).wait();
  await (await loanNFT.grantRole(MINTER_NFT_ROLE, loanMarketplaceAddress)).wait();
  await (await collateralVault.grantRole(VAULT_OPERATOR_ROLE, loanMarketplaceAddress)).wait();
  await (await loanMarketplace.grantRole(MARKETPLACE_EMI_OPERATOR_ROLE, emiManagerAddress)).wait();
  await (await referralManager.setRewardVault(wallets.reserve)).wait();

  // Fund contracts that pay user rewards / fulfill token claims from the appropriate ecosystem pools.
  const icoSigner = signers.find((s: any) => s.address.toLowerCase() === wallets.ico.toLowerCase());
  const reserveSigner = signers.find((s: any) => s.address.toLowerCase() === wallets.reserve.toLowerCase());
  if (icoSigner) {
    await (await token.connect(icoSigner).transfer(presaleAddress, ethers.parseUnits(process.env.PRESALE_TOKEN_ALLOCATION || "100000000", 18))).wait();
    await (await token.connect(icoSigner).transfer(lendingAddress, ethers.parseUnits(process.env.LENDING_LIQUIDITY || "10000000", 18))).wait();
  }
  if (reserveSigner) {
    const STAKING_ADMIN_ROLE = ethers.keccak256(ethers.toUtf8Bytes("STAKING_ADMIN_ROLE"));
    await (await staking.grantRole(STAKING_ADMIN_ROLE, reserveSigner.address)).wait();
    const rewardAmount = ethers.parseUnits(process.env.STAKING_REWARD_POOL || "5000000", 18);
    await (await token.connect(reserveSigner).approve(stakingAddress, rewardAmount)).wait();
    await (await staking.connect(reserveSigner).fundRewardPool(rewardAmount)).wait();
  }

  const networkInfo = await hh.provider.getNetwork();
  const chainId = networkInfo.chainId.toString();
  const networkName = networkInfo.name || process.env.HARDHAT_NETWORK || "unknown";

  const deployment = {
    network: networkName,
    chainId,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: deployed,
  };
  fs.mkdirSync(path.resolve("deployments"), { recursive: true });
  fs.writeFileSync(path.resolve("deployments", `${chainId}.json`), JSON.stringify(deployment, (key, value) => typeof value === 'bigint' ? value.toString() : value, 2));

  const config = `// Generated by scripts/deploy-ecosystem.ts. Do not hand-edit deployed addresses.\nexport const CONTRACTS = {\n  token: "${tokenAddress}",\n  presale: "${presaleAddress}",\n  treasury: "${treasuryAddress}",\n  staking: "${stakingAddress}",\n  lending: "${lendingAddress}",\n  vesting: "${vestingAddress}",\n  referral: "${deployed.ReferralManager.address}",\n  bonusEngine: "${deployed.BonusEngine.address}",\n  marketplace: "${nftMarketplaceAddress}",\n  collateralVault: "${collateralVaultAddress}",\n  participantNFT: "${deployed.ParticipantNFT.address}",\n  loanManager: "${loanManagerAddress}",\n  loanMarketplace: "${loanMarketplaceAddress}",\n  emiManager: "${emiManagerAddress}",\n  liquidation: "${liquidationAddress}",\n  loanNFT: "${deployed.LoanNFT.address}",\n  reputationNFT: "${deployed.ReputationNFT.address}",\n  guruNFT: "${deployed.GuruNFT.address}",\n  bonusManager: "${deployed.BonusManager.address}",\n};\n`;
  fs.writeFileSync(path.resolve("src/Config/contracts.ts"), config);
  const networkPrefix = chainId === '97' ? 'VITE_BSC_TESTNET' : chainId === '56' ? 'VITE_BSC_MAINNET' : chainId === '11155111' ? 'VITE_SEPOLIA' : 'VITE';
  const viteEnv = Object.entries({
    VITE_CHAIN_ID: chainId,
    VITE_RPC_URL: process.env.VITE_RPC_URL || (chainId === "31337" ? "http://127.0.0.1:8545" : process.env.RPC_URL || ""),
    VITE_BLOCK_EXPLORER_URL: process.env.VITE_BLOCK_EXPLORER_URL || "",
    [`${networkPrefix}_ABCD_TOKEN`]: tokenAddress,
    [`${networkPrefix}_PRESALE`]: presaleAddress,
    [`${networkPrefix}_TREASURY`]: treasuryAddress,
    [`${networkPrefix}_STAKING`]: stakingAddress,
    [`${networkPrefix}_TOKEN_VESTING`]: vestingAddress,
    [`${networkPrefix}_LENDING`]: lendingAddress,
    [`${networkPrefix}_REFERRAL`]: deployed.ReferralManager.address,
    [`${networkPrefix}_BONUS_ENGINE`]: deployed.BonusEngine.address,
    [`${networkPrefix}_MARKETPLACE`]: nftMarketplaceAddress,
    [`${networkPrefix}_COLLATERAL_VAULT`]: collateralVaultAddress,
    [`${networkPrefix}_PARTICIPANT_NFT`]: deployed.ParticipantNFT.address,
    [`${networkPrefix}_LOAN_MANAGER`]: loanManagerAddress,
    [`${networkPrefix}_LOAN_MARKETPLACE`]: loanMarketplaceAddress,
    [`${networkPrefix}_EMI_MANAGER`]: emiManagerAddress,
    [`${networkPrefix}_LIQUIDATION`]: liquidationAddress,
    [`${networkPrefix}_LOAN_NFT`]: deployed.LoanNFT.address,
    [`${networkPrefix}_REPUTATION_NFT`]: deployed.ReputationNFT.address,
    [`${networkPrefix}_GURU_NFT`]: deployed.GuruNFT.address,
    [`${networkPrefix}_BONUS_MANAGER`]: deployed.BonusManager.address,
  }).map(([k, v]) => `${k}=${v}`).join("\n") + "\n";
  fs.writeFileSync(path.resolve(".env.local"), viteEnv);

  console.log(`Deployment saved for chain ${chainId} at deployments/${chainId}.json`);
  console.log(`Frontend environment generated for chain ${chainId}. Build the frontend separately for this network.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
