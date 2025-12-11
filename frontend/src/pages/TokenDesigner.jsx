import { useState, useEffect, useRef } from 'react';
import { useAccount, useSigner } from 'wagmi';
import { useNavigate } from 'react-router-dom';
import { chatAPI, tokenAPI } from '../services/api';
import { deployToken } from '../utils/contracts';
import './TokenDesigner.css';

const TokenDesigner = () => {
  const { address, isConnected } = useAccount();
  const { data: signer } = useSigner();
  const navigate = useNavigate();

  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [tokenConfig, setTokenConfig] = useState(null);
  const [isDeploying, setIsDeploying] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!isConnected) {
      navigate('/');
    }
  }, [isConnected, navigate]);

  useEffect(() => {
    const initConversation = async () => {
      if (address && !conversationId) {
        try {
          const response = await chatAPI.createConversation(
            address,
            'Token Design Session'
          );
          setConversationId(response.conversation.id);

          setMessages([
            {
              role: 'assistant',
              content:
                "Hello! I'm your AI token design assistant. I'll help you create the perfect Vibecoin for your project.\n\nLet's start by understanding your vision. What kind of token would you like to create? Tell me about your project!",
            },
          ]);
        } catch (error) {
          console.error('Failed to create conversation:', error);
        }
      }
    };

    initConversation();
  }, [address, conversationId]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || !conversationId || isLoading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await chatAPI.sendMessage(conversationId, userMessage);

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response.message.content },
      ]);

      if (response.tokenConfig) {
        setTokenConfig(response.tokenConfig);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an error. Please try again.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeploy = async () => {
    if (!tokenConfig || !signer || !address) return;

    setIsDeploying(true);

    try {
      const result = await deployToken(signer, tokenConfig);

      await tokenAPI.createToken({
        tokenAddress: result.tokenAddress,
        name: tokenConfig.name,
        symbol: tokenConfig.symbol,
        initialSupply: tokenConfig.initialSupply,
        maxSupply: tokenConfig.maxSupply,
        decimals: tokenConfig.decimals || 18,
        ownerAddress: address,
        network: 'baseSepolia',
        txHash: result.txHash,
      });

      await tokenAPI.generateMarketing(result.tokenAddress, tokenConfig);

      navigate(`/token/${result.tokenAddress}`);
    } catch (error) {
      console.error('Deployment failed:', error);
      alert('Deployment failed: ' + error.message);
    } finally {
      setIsDeploying(false);
    }
  };

  if (!isConnected) {
    return null;
  }

  return (
    <div className="token-designer">
      <div className="designer-container">
        <div className="chat-section">
          <div className="chat-header">
            <h2>AI Token Designer</h2>
            <p>Design your perfect Vibecoin with AI assistance</p>
          </div>

          <div className="messages-container">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message ${msg.role}`}>
                <div className="message-content">{msg.content}</div>
              </div>
            ))}
            {isLoading && (
              <div className="message assistant">
                <div className="message-content typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="message-input-form">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Describe your token idea..."
              disabled={isLoading}
              className="message-input"
            />
            <button
              type="submit"
              disabled={isLoading || !inputMessage.trim()}
              className="send-button"
            >
              Send
            </button>
          </form>
        </div>

        {tokenConfig && (
          <div className="config-section">
            <h3>Token Configuration</h3>
            <div className="config-details">
              <div className="config-item">
                <span className="config-label">Name:</span>
                <span className="config-value">{tokenConfig.name}</span>
              </div>
              <div className="config-item">
                <span className="config-label">Symbol:</span>
                <span className="config-value">{tokenConfig.symbol}</span>
              </div>
              <div className="config-item">
                <span className="config-label">Initial Supply:</span>
                <span className="config-value">
                  {tokenConfig.initialSupply.toLocaleString()}
                </span>
              </div>
              <div className="config-item">
                <span className="config-label">Max Supply:</span>
                <span className="config-value">
                  {tokenConfig.maxSupply.toLocaleString()}
                </span>
              </div>
              <div className="config-item">
                <span className="config-label">Decimals:</span>
                <span className="config-value">
                  {tokenConfig.decimals || 18}
                </span>
              </div>
            </div>

            <button
              onClick={handleDeploy}
              disabled={isDeploying}
              className="deploy-button"
            >
              {isDeploying ? 'Deploying...' : 'Deploy Token'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TokenDesigner;
