const requiredInProduction = (name, fallback = undefined) => {
  const value = process.env[name] ?? fallback;
  if (process.env.NODE_ENV === 'production' && !value) {
    throw new Error(`Missing required production configuration: ${name}`);
  }
  return value;
};

module.exports = {
  node_env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  url: process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/abcdefi',

  jwt: requiredInProduction('JWT_SECRET', 'abcdefi-local-development-secret-change-me'),
  jwt_expiry: process.env.JWT_EXPIRY || '15m',
  refresh_secret: requiredInProduction('JWT_REFRESH_SECRET', 'abcdefi-local-refresh-secret-change-me'),
  refresh_expiry: process.env.JWT_REFRESH_EXPIRY || '7d',

  frontend_url: process.env.FRONTEND_URL || 'http://localhost:5173',
  walletNonceTTL: Number(process.env.WALLET_NONCE_TTL || 300),

  // ABCDeFi supports local development plus the intended BSC deployments.
  allowedChains: String(process.env.ALLOWED_CHAINS || '31337,97,56')
    .split(',')
    .map((value) => Number(value.trim()))
    .filter(Number.isInteger),

  MAX_LTV: Number(process.env.MAX_LTV || 35),
  DEFAULT_INTEREST_RATE: Number(process.env.DEFAULT_INTEREST_RATE || 9.25),

  smtp_host: process.env.SMTP_HOST || '',
  smtp_port: Number(process.env.SMTP_PORT || 465),
  smtp_secure: String(process.env.SMTP_SECURE || 'true').toLowerCase() === 'true',
  smtp_user: process.env.SMTP_USER || '',
  smtp_pass: process.env.SMTP_PASS || '',

  google_id: process.env.GOOGLE_CLIENT_ID || '',
  google_secret: process.env.GOOGLE_CLIENT_SECRET || '',
  fb_id: process.env.FACEBOOK_APP_ID || '',
  fb_secret: process.env.FACEBOOK_APP_SECRET || '',
  apple_id: process.env.APPLE_CLIENT_ID || '',
  apple_team_id: process.env.APPLE_TEAM_ID || '',
  apple_key_id: process.env.APPLE_KEY_ID || '',
  apple_private_key: process.env.APPLE_PRIVATE_KEY_PATH || '',

  RPC_URL: process.env.RPC_URL || 'http://127.0.0.1:8545',
  COLLATERAL_VAULT_ADDRESS: process.env.COLLATERAL_VAULT_ADDRESS || '',
  LOAN_MARKETPLACE_ADDRESS: process.env.LOAN_MARKETPLACE_ADDRESS || '',
};
