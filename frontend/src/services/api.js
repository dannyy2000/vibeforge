import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Chat API
export const chatAPI = {
  createConversation: async (walletAddress, title) => {
    const response = await api.post('/api/chat/conversations', {
      walletAddress,
      title,
    });
    return response.data;
  },

  sendMessage: async (conversationId, message) => {
    const response = await api.post('/api/chat/messages', {
      conversationId,
      message,
    });
    return response.data;
  },

  getConversation: async (conversationId) => {
    const response = await api.get(`/api/chat/conversations/${conversationId}`);
    return response.data;
  },

  getUserConversations: async (walletAddress) => {
    const response = await api.get(`/api/chat/users/${walletAddress}/conversations`);
    return response.data;
  },
};

// Token API
export const tokenAPI = {
  createToken: async (tokenData) => {
    const response = await api.post('/api/tokens', tokenData);
    return response.data;
  },

  getAllTokens: async () => {
    const response = await api.get('/api/tokens');
    return response.data;
  },

  getTokensByOwner: async (ownerAddress) => {
    const response = await api.get(`/api/tokens/owner/${ownerAddress}`);
    return response.data;
  },

  getTokenByAddress: async (tokenAddress) => {
    const response = await api.get(`/api/tokens/${tokenAddress}`);
    return response.data;
  },

  generateMarketing: async (tokenAddress, tokenConfig) => {
    const response = await api.post(`/api/tokens/${tokenAddress}/marketing`, {
      tokenConfig,
    });
    return response.data;
  },
};

export default api;
