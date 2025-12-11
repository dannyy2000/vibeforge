// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./VibeToken.sol";

/**
 * @title TokenFactory
 * @dev Factory contract to deploy VibeTokens
 * Part of VibeForge - AI-Powered Token Launcher
 */
contract TokenFactory {
    event TokenCreated(
        address indexed tokenAddress,
        address indexed owner,
        string name,
        string symbol,
        uint256 initialSupply,
        uint256 timestamp
    );

    struct TokenInfo {
        address tokenAddress;
        string name;
        string symbol;
        uint256 initialSupply;
        uint256 maxSupply;
        address owner;
        uint256 createdAt;
    }

    TokenInfo[] public deployedTokens;
    mapping(address => address[]) public ownerToTokens;
    mapping(address => TokenInfo) public tokenInfo;

    uint256 public deploymentFee = 0.001 ether;
    address public feeRecipient;

    constructor(address _feeRecipient) {
        feeRecipient = _feeRecipient;
    }

    function createToken(
        string memory name,
        string memory symbol,
        uint256 initialSupply,
        uint256 maxSupply,
        uint8 decimals
    ) external payable returns (address) {
        require(msg.value >= deploymentFee, "TokenFactory: Insufficient fee");
        require(bytes(name).length > 0, "TokenFactory: Name required");
        require(bytes(symbol).length > 0, "TokenFactory: Symbol required");
        require(maxSupply >= initialSupply, "TokenFactory: Invalid supply");

        VibeToken newToken = new VibeToken(
            name,
            symbol,
            initialSupply,
            maxSupply,
            decimals,
            msg.sender
        );

        address tokenAddress = address(newToken);

        TokenInfo memory info = TokenInfo({
            tokenAddress: tokenAddress,
            name: name,
            symbol: symbol,
            initialSupply: initialSupply,
            maxSupply: maxSupply,
            owner: msg.sender,
            createdAt: block.timestamp
        });

        deployedTokens.push(info);
        ownerToTokens[msg.sender].push(tokenAddress);
        tokenInfo[tokenAddress] = info;

        if (msg.value > 0) {
            payable(feeRecipient).transfer(msg.value);
        }

        emit TokenCreated(
            tokenAddress,
            msg.sender,
            name,
            symbol,
            initialSupply,
            block.timestamp
        );

        return tokenAddress;
    }

    function getTokensByOwner(address owner) external view returns (address[] memory) {
        return ownerToTokens[owner];
    }

    function getTotalTokensCreated() external view returns (uint256) {
        return deployedTokens.length;
    }

    function getTokenInfoByAddress(address tokenAddress)
        external
        view
        returns (TokenInfo memory)
    {
        return tokenInfo[tokenAddress];
    }

    function getAllTokens() external view returns (TokenInfo[] memory) {
        return deployedTokens;
    }

    function updateDeploymentFee(uint256 newFee) external {
        require(msg.sender == feeRecipient, "TokenFactory: Not authorized");
        deploymentFee = newFee;
    }

    function updateFeeRecipient(address newRecipient) external {
        require(msg.sender == feeRecipient, "TokenFactory: Not authorized");
        feeRecipient = newRecipient;
    }
}
