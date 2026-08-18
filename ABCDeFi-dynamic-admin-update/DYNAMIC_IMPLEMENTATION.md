# ABCDeFi Dynamic Frontend + Admin Update

## Implemented

- Added authenticated administrator middleware and role enforcement.
- Added live admin dashboard metrics from MongoDB instead of hardcoded admin KPI data.
- Added paginated/searchable/filterable admin user API.
- Added dynamic user KYC/status updates, password reset and deletion endpoints.
- Added database-backed system settings CRUD.
- Added administrator notification broadcast persisted to users.
- Added admin event infrastructure and polling fallback for dashboard refreshes.
- Replaced the previous `AdminPortalEngine` mock state with a database-backed administrator UI containing authentication, KPI cards, user management, sorting, filtering, pagination, settings and notification broadcast.
- Added safer notification schema fields (`userId`, timestamps and consistent read state).
- Added network-aware deployment output under `deployments/<chainId>.json`.
- Public-network deployments now require explicit treasury/allocation wallet addresses instead of silently assigning every allocation to the deployer.
- Deployment generates network-specific Vite variables and chain ID so separate Sepolia/BSC Testnet/BSC Mainnet builds can use the correct addresses.
- Added MetaMask network-add/switch support for Sepolia and BSC Mainnet.
- Added a backend auth middleware regression test.

## Local development

1. Start Hardhat: `npx hardhat node`
2. Deploy: `npm run deploy:local`
3. Start backend: `cd backend/backend && npm run dev`
4. Start frontend: `npm run dev`

## Public testnet/mainnet deployment

Deploy each network separately. Never reuse local addresses on a public network.

Required secrets for deployment:

- `PRIVATE_KEY`
- `SEPOLIA_RPC_URL` for Sepolia
- `BSC_TESTNET_RPC_URL` for BSC Testnet
- `BSC_MAINNET_RPC_URL` for BSC Mainnet
- `FOUNDER_WALLET`
- `ICO_WALLET`
- `MARKETING_WALLET`
- `FINANCE_WALLET`
- `ADVISOR_WALLET`
- `RESERVE_WALLET`
- `CONTINGENCY_WALLET`

Commands:

- `npm run deploy:sepolia`
- `npm run deploy:bsc-testnet`
- `npm run deploy:bsc-mainnet`

The deployment writes `deployments/<chainId>.json` and generates the current build's `.env.local`/contract configuration. Build the frontend separately for the selected chain.

## Important limitation

The repository contains many legacy/mock feature modules outside the new admin surface. Existing mock data has intentionally not been deleted because local Hardhat/testnet environments may have no historical NFT, loan or market activity. Those modules should be migrated feature-by-feature to indexed/API/on-chain data before a production launch.

The uploaded repository also contains pre-existing TypeScript issues and missing optional dependencies unrelated to this update. A full production build must be run after a clean `npm install` on the target development environment.

## Security

Never commit `.env`, `.env.local`, private keys, seed phrases, JWT secrets, SMTP passwords or API secrets. Public Vite variables must contain public configuration only.
