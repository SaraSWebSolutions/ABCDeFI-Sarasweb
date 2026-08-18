const RPC_URL = process.env.RPC_URL || 'http://127.0.0.1:8545';

const CONTRACT_ADDRESSES = {
  LoanNFT: process.env.LOAN_NFT_ADDRESS || '0x3235F883109a96eE52882A3c03531Ff9c878f8ED',
  FranchiseNFT: process.env.FRANCHISE_NFT_ADDRESS || '0x811A1B43c7B6D821bA48439F57b0185e7DF47A11',
  LegionNFT: process.env.LEGION_NFT_ADDRESS || '0x1C2F8e68Ea47a16E64Ff48D3d98B356f9166F13D',
};

const LoanNFT_ABI = [
  'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
  'event LoanNFTMinted(uint256 indexed tokenId, uint256 indexed loanId, address borrower, address lender)',
];

const FranchiseNFT_ABI = [
  'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
  'event FranchiseNFTMinted(uint256 indexed franchiseId, address indexed franchisee, string territoryCode, uint256 level, uint256 priceUSD, uint256 lockExpiryTimestamp)',
];

const LegionNFT_ABI = [
  'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)',
  'event LegionNFTMinted(uint256 indexed nftId, address indexed owner, string name, string territory, uint256 level, uint256 parentId, string character, string metadataURI)',
];

module.exports = {
  RPC_URL,
  CONTRACT_ADDRESSES,
  LoanNFT_ABI,
  FranchiseNFT_ABI,
  LegionNFT_ABI,
};
