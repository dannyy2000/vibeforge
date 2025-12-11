import { Link } from 'react-router-dom';
import { useAccount } from 'wagmi';
import './Landing.css';

const Landing = () => {
  const { isConnected } = useAccount();

  return (
    <div className="landing">
      <div className="hero">
        <h1 className="hero-title">
          <span className="gradient-text">VibeForge</span>
        </h1>
        <p className="hero-subtitle">
          AI-Powered Community Token Launcher
        </p>
        <p className="hero-description">
          Design, deploy, and launch your Vibecoin in minutes using the power of AI.
          No coding required.
        </p>

        <div className="hero-actions">
          {isConnected ? (
            <Link to="/designer" className="cta-button primary">
              Start Building
            </Link>
          ) : (
            <div className="cta-button disabled">
              Connect Wallet to Start
            </div>
          )}
          <Link to="/dashboard" className="cta-button secondary">
            Explore Tokens
          </Link>
        </div>
      </div>

      <div className="features">
        <div className="feature-card">
          <div className="feature-icon">🤖</div>
          <h3>AI Token Designer</h3>
          <p>
            Chat with our AI to design perfect tokenomics for your project.
            Get expert recommendations in seconds.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">⚡</div>
          <h3>One-Click Deploy</h3>
          <p>
            Deploy your token to Base Sepolia with a single click.
            Smart contracts generated and verified automatically.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">📊</div>
          <h3>Marketing Suite</h3>
          <p>
            AI generates marketing materials, social content, and launch
            announcements for your token.
          </p>
        </div>

        <div className="feature-card">
          <div className="feature-icon">🎯</div>
          <h3>Analytics Dashboard</h3>
          <p>
            Track your token's performance, holders, and trading activity
            in real-time.
          </p>
        </div>
      </div>

      <div className="hackathon-badge">
        <p>Built for</p>
        <a
          href="https://dorahacks.io/hackathon/seedifyvibecoins"
          target="_blank"
          rel="noopener noreferrer"
        >
          Seedify VibeCoins Hackathon
        </a>
      </div>
    </div>
  );
};

export default Landing;
