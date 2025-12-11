import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAccount } from 'wagmi';
import { tokenAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { address, isConnected } = useAccount();
  const [tokens, setTokens] = useState([]);
  const [userTokens, setUserTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetchTokens = async () => {
      setLoading(true);
      try {
        const [allTokensRes, userTokensRes] = await Promise.all([
          tokenAPI.getAllTokens(),
          address ? tokenAPI.getTokensByOwner(address) : Promise.resolve({ tokens: [] })
        ]);

        setTokens(allTokensRes.tokens || []);
        setUserTokens(userTokensRes.tokens || []);
      } catch (error) {
        console.error('Failed to fetch tokens:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTokens();
  }, [address]);

  const displayTokens = activeTab === 'my' ? userTokens : tokens;

  return (
    <div className="dashboard">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Token Dashboard</h1>
          <p>Explore all Vibecoins created on VibeForge</p>
        </div>

        <div className="tabs">
          <button
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            All Tokens ({tokens.length})
          </button>
          {isConnected && (
            <button
              className={`tab ${activeTab === 'my' ? 'active' : ''}`}
              onClick={() => setActiveTab('my')}
            >
              My Tokens ({userTokens.length})
            </button>
          )}
        </div>

        {loading ? (
          <div className="loading">Loading tokens...</div>
        ) : displayTokens.length === 0 ? (
          <div className="empty-state">
            <p>No tokens found</p>
            {isConnected && (
              <Link to="/designer" className="create-button">
                Create Your First Token
              </Link>
            )}
          </div>
        ) : (
          <div className="tokens-grid">
            {displayTokens.map((token) => (
              <Link
                key={token.id}
                to={`/token/${token.token_address}`}
                className="token-card"
              >
                <div className="token-icon">
                  {token.symbol?.charAt(0) || 'V'}
                </div>
                <h3>{token.name}</h3>
                <div className="token-symbol">{token.symbol}</div>
                <div className="token-stats">
                  <div className="stat">
                    <span className="stat-label">Supply</span>
                    <span className="stat-value">
                      {Number(token.initial_supply).toLocaleString()}
                    </span>
                  </div>
                  <div className="stat">
                    <span className="stat-label">Max</span>
                    <span className="stat-value">
                      {Number(token.max_supply).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="token-network">
                  {token.network || 'Base Sepolia'}
                </div>
                <div className="token-date">
                  Created {new Date(token.created_at).toLocaleDateString()}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
