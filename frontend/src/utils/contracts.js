import { ethers } from 'ethers';

const FACTORY_ABI = [
  "function createToken(string name, string symbol, uint256 initialSupply, uint256 maxSupply, uint8 decimals) payable returns (address)",
  "function deploymentFee() view returns (uint256)",
  "function getTokensByOwner(address owner) view returns (address[])",
  "function getTotalTokensCreated() view returns (uint256)",
  "event TokenCreated(address indexed tokenAddress, address indexed owner, string name, string symbol, uint256 initialSupply, uint256 timestamp)"
];

const TOKEN_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address account) view returns (uint256)",
  "function owner() view returns (address)",
  "function maxSupply() view returns (uint256)",
  "function tradingEnabled() view returns (bool)",
  "function enableTrading()",
  "function mint(address to, uint256 amount)",
  "function burn(uint256 amount)"
];

export const getFactoryContract = (provider) => {
  const factoryAddress = import.meta.env.VITE_FACTORY_CONTRACT_ADDRESS;
  if (!factoryAddress) {
    throw new Error('Factory contract address not configured');
  }
  return new ethers.Contract(factoryAddress, FACTORY_ABI, provider);
};

export const getTokenContract = (tokenAddress, provider) => {
  return new ethers.Contract(tokenAddress, TOKEN_ABI, provider);
};

export const deployToken = async (signer, tokenConfig) => {
  const factory = getFactoryContract(signer);
  const fee = await factory.deploymentFee();

  const tx = await factory.createToken(
    tokenConfig.name,
    tokenConfig.symbol,
    tokenConfig.initialSupply,
    tokenConfig.maxSupply,
    tokenConfig.decimals || 18,
    { value: fee }
  );

  const receipt = await tx.wait();

  // Parse the TokenCreated event
  const event = receipt.logs
    .map(log => {
      try {
        return factory.interface.parseLog(log);
      } catch {
        return null;
      }
    })
    .find(e => e && e.name === 'TokenCreated');

  return {
    tokenAddress: event.args.tokenAddress,
    txHash: receipt.hash,
    blockNumber: receipt.blockNumber
  };
};

export { FACTORY_ABI, TOKEN_ABI };
