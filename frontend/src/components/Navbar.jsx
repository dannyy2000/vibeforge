import { Link } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">✨</span>
          <span className="logo-text">VibeForge</span>
        </Link>

        <div className="navbar-links">
          <Link to="/designer" className="nav-link">
            Token Designer
          </Link>
          <Link to="/dashboard" className="nav-link">
            Dashboard
          </Link>
          <a
            href="https://dorahacks.io/hackathon/seedifyvibecoins"
            target="_blank"
            rel="noopener noreferrer"
            className="nav-link"
          >
            Hackathon
          </a>
        </div>

        <div className="navbar-wallet">
          <ConnectButton />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
