import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { tokenAPI } from '../services/api';
import './TokenDetails.css';

const TokenDetails = () => {
  const { address } = useParams();
  const [token, setToken] = useState(null);
  const [marketing, setMarketing] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTokenDetails = async () => {
      setLoading(true);
      try {
        const response = await tokenAPI.getTokenByAddress(address);
        setToken(response.token);
        setMarketing(response.marketing || []);
      } catch (error) {
        console.error('Failed to fetch token details:', error);
      } finally {
        setLoading(false);
      }
    };

    if (address) {
      fetchTokenDetails();
    }
  }, [address]);

  if (loading) {
    return (
      <div className="token-details">
        <div className="loading">Loading token details...</div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="token-details">
        <div className="error">Token not found</div>
      </div>
    );
  }

  return (
    <div className="token-details">
      <div className="details-container">
        <Link to="/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <div className="token-header">
          <div className="token-icon-large">
            {token.symbol?.charAt(0) || 'V'}
          </div>
          <div className="token-info">
            <h1>{token.name}</h1>
            <div className="token-symbol-large">{token.symbol}</div>
            <div className="token-address">
              <span className="label">Contract Address:</span>
              <code>{token.token_address}</code>
            </div>
          </div>
        </div>

        <div className="details-grid">
          <div className="detail-section">
            <h2>Token Information</h2>
            <div className="detail-list">
              <div className="detail-item">
                <span className="detail-label">Initial Supply</span>
                <span className="detail-value">
                  {Number(token.initial_supply).toLocaleString()}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Max Supply</span>
                <span className="detail-value">
                  {Number(token.max_supply).toLocaleString()}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Decimals</span>
                <span className="detail-value">{token.decimals}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Network</span>
                <span className="detail-value">
                  {token.network || 'Base Sepolia'}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Owner</span>
                <span className="detail-value">
                  <code>{token.owner_address}</code>
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Created</span>
                <span className="detail-value">
                  {new Date(token.created_at).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {marketing.length > 0 && (
            <div className="detail-section">
              <h2>AI-Generated Marketing</h2>
              <div className="marketing-content">
                {marketing.map((item) => {
                  let content;
                  try {
                    content = JSON.parse(item.content);
                  } catch {
                    content = item.content;
                  }

                  return (
                    <div key={item.id} className="marketing-item">
                      <h3>{item.content_type}</h3>
                      <div className="marketing-text">
                        {typeof content === 'object'
                          ? JSON.stringify(content, null, 2)
                          : content}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {token.tx_hash && (
          <div className="transaction-link">
            <a
              href={`https://sepolia.basescan.org/tx/${token.tx_hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="view-tx-button"
            >
              View on Block Explorer →
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default TokenDetails;
