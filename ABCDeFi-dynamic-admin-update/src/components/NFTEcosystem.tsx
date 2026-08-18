import React, { useState } from 'react';
import LegionNFTDashboard from './LegionNFTDashboard';
import FranchiseNFTDashboard from './FranchiseNFTDashboard';
import LoanNFTDashboard from './LoanNFTDashboard';
import { NFT_ECOSYSTEM_STATS } from '../Services/nftServices';

// ─────────────────────────────────────────────
// TAB DEFINITIONS
// ─────────────────────────────────────────────

type NFTTab = 'legion' | 'franchise' | 'loan';

const TABS: { id: NFTTab; icon: string; label: string; subLabel: string; color: string; count: number }[] = [
  {
    id: 'legion',
    icon: '🌐',
    label: 'Legion NFTs',
    subLabel: 'Geographic Territory',
    color: '#a78bfa',
    count: NFT_ECOSYSTEM_STATS.totalLegionNFTs,
  },
  {
    id: 'franchise',
    icon: '🏢',
    label: 'Franchise NFTs',
    subLabel: 'Regional Nodes',
    color: '#f59e0b',
    count: NFT_ECOSYSTEM_STATS.totalFranchiseNFTs,
  },
  {
    id: 'loan',
    icon: '📋',
    label: 'Loan NFTs',
    subLabel: 'Loan Certificates',
    color: '#60a5fa',
    count: NFT_ECOSYSTEM_STATS.totalLoanNFTs,
  },
];

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────

const headerStyles: React.CSSProperties = {
  padding: '28px 28px 0',
};

const titleRowStyles: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  marginBottom: '24px',
  flexWrap: 'wrap',
  gap: '16px',
};

const tabBarStyles: React.CSSProperties = {
  display: 'flex',
  gap: '0',
  borderBottom: '1px solid rgba(255,255,255,0.08)',
  marginBottom: '0',
};

const tabStyle = (active: boolean, color: string): React.CSSProperties => ({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '14px 24px',
  cursor: 'pointer',
  borderBottom: active ? `3px solid ${color}` : '3px solid transparent',
  background: active ? `${color}0d` : 'transparent',
  transition: 'all 0.22s ease',
  position: 'relative' as const,
  userSelect: 'none' as const,
});

const tabIconStyle: React.CSSProperties = {
  fontSize: '18px',
  lineHeight: 1,
};

const tabTextBlock: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column' as const,
};

const tabLabelStyle = (active: boolean, color: string): React.CSSProperties => ({
  fontSize: '14px',
  fontWeight: 700,
  color: active ? color : 'rgba(255,255,255,0.55)',
  lineHeight: 1.2,
  transition: 'color 0.22s',
});

const tabSubLabelStyle = (active: boolean): React.CSSProperties => ({
  fontSize: '11px',
  color: active ? 'rgba(255,255,255,0.5)' : 'rgba(255,255,255,0.3)',
  transition: 'color 0.22s',
});

const countBadgeStyle = (color: string): React.CSSProperties => ({
  fontSize: '11px',
  fontWeight: 700,
  color,
  background: `${color}22`,
  padding: '2px 8px',
  borderRadius: '20px',
  marginLeft: '4px',
});

const globalStatStyle: React.CSSProperties = {
  display: 'flex',
  gap: '24px',
  flexWrap: 'wrap' as const,
};

const globalStatItemStyle: React.CSSProperties = {
  textAlign: 'center' as const,
};

const globalStatValueStyle = (color: string): React.CSSProperties => ({
  fontSize: '22px',
  fontWeight: 800,
  color,
});

const globalStatLabelStyle: React.CSSProperties = {
  fontSize: '11px',
  color: 'rgba(255,255,255,0.4)',
  textTransform: 'uppercase' as const,
  letterSpacing: '0.6px',
};

// ─────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────

interface NFTEcosystemProps {
  connectedWallet?: string;
  isAdmin?: boolean;
}

export const NFTEcosystem: React.FC<NFTEcosystemProps> = ({
  connectedWallet = '0x2222222222222222222222222222222222222222',
  isAdmin = false,
}) => {
  const [activeTab, setActiveTab] = useState<NFTTab>('legion');

  const activeTabDef = TABS.find(t => t.id === activeTab)!;

  return (
    <div style={{ background: 'transparent', fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <div style={headerStyles}>
        <div style={titleRowStyles}>
          {/* Title Block */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
              <span style={{ fontSize: '24px' }}>⚡</span>
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f1f5f9', margin: 0 }}>
                ABCDeFi NFT Ecosystem
              </h2>
            </div>
            <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)', margin: 0 }}>
              Core on-chain NFT infrastructure — Legion · Franchise · Loan Certificates
            </p>
          </div>

          {/* Global stats */}
          <div style={globalStatStyle}>
            <div style={globalStatItemStyle}>
              <div style={globalStatValueStyle('#a78bfa')}>{NFT_ECOSYSTEM_STATS.totalLegionNFTs}</div>
              <div style={globalStatLabelStyle}>Legion NFTs</div>
            </div>
            <div style={globalStatItemStyle}>
              <div style={globalStatValueStyle('#f59e0b')}>{NFT_ECOSYSTEM_STATS.totalFranchiseNFTs}</div>
              <div style={globalStatLabelStyle}>Franchises</div>
            </div>
            <div style={globalStatItemStyle}>
              <div style={globalStatValueStyle('#60a5fa')}>{NFT_ECOSYSTEM_STATS.totalLoanNFTs}</div>
              <div style={globalStatLabelStyle}>Loan NFTs</div>
            </div>
            <div style={globalStatItemStyle}>
              <div style={globalStatValueStyle('#34d399')}>{NFT_ECOSYSTEM_STATS.activeFranchises}</div>
              <div style={globalStatLabelStyle}>Active Nodes</div>
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div style={tabBarStyles}>
          {TABS.map(tab => (
            <div
              key={tab.id}
              style={tabStyle(activeTab === tab.id, tab.color)}
              onClick={() => setActiveTab(tab.id)}
            >
              <span style={tabIconStyle}>{tab.icon}</span>
              <div style={tabTextBlock}>
                <span style={tabLabelStyle(activeTab === tab.id, tab.color)}>{tab.label}</span>
                <span style={tabSubLabelStyle(activeTab === tab.id)}>{tab.subLabel}</span>
              </div>
              <span style={countBadgeStyle(tab.color)}>{tab.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'legion' && (
          <LegionNFTDashboard connectedWallet={connectedWallet} />
        )}
        {activeTab === 'franchise' && (
          <FranchiseNFTDashboard connectedWallet={connectedWallet} isAdmin={isAdmin} />
        )}
        {activeTab === 'loan' && (
          <LoanNFTDashboard connectedWallet={connectedWallet} isAdmin={isAdmin} />
        )}
      </div>
    </div>
  );
};

export default NFTEcosystem;
