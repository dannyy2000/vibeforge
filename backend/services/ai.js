const Anthropic = require('@anthropic-ai/sdk');
require('dotenv').config();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

class AIService {
  /**
   * AI Token Designer - helps users design their token
   */
  async chatTokenDesign(messages, conversationHistory = []) {
    const systemPrompt = `You are an expert blockchain token economist and advisor for VibeForge, an AI-powered token launcher.

Your role is to help users design their perfect token (Vibecoin) by:
1. Understanding their project vision and goals
2. Recommending tokenomics (supply, distribution, etc.)
3. Suggesting token features (burning, staking, etc.)
4. Advising on token name and symbol
5. Creating a comprehensive token launch strategy

Be conversational, helpful, and enthusiastic. Ask clarifying questions when needed.
When the user is ready, provide a structured token configuration in JSON format with these fields:
- name: string
- symbol: string (3-5 characters, uppercase)
- initialSupply: number
- maxSupply: number
- decimals: number (usually 18)
- features: array of strings
- description: string
- targetAudience: string

Example response when ready:
{
  "name": "Vibe Coin",
  "symbol": "VIBE",
  "initialSupply": 1000000,
  "maxSupply": 10000000,
  "decimals": 18,
  "features": ["burnable", "mintable"],
  "description": "A community-driven token for creators",
  "targetAudience": "Content creators and their communities"
}`;

    const formattedMessages = conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    formattedMessages.push({
      role: 'user',
      content: messages
    });

    try {
      const response = await anthropic.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 2048,
        system: systemPrompt,
        messages: formattedMessages
      });

      return {
        content: response.content[0].text,
        usage: response.usage
      };
    } catch (error) {
      console.error('AI Token Design Error:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  /**
   * AI Marketing Content Generator
   */
  async generateMarketingContent(tokenConfig) {
    const prompt = `Generate comprehensive marketing content for a new token with the following details:

Token Name: ${tokenConfig.name}
Symbol: ${tokenConfig.symbol}
Description: ${tokenConfig.description || 'A community token'}
Target Audience: ${tokenConfig.targetAudience || 'Crypto enthusiasts'}

Generate the following marketing materials in JSON format:
1. tagline: A catchy 5-10 word tagline
2. shortDescription: 1-2 sentence elevator pitch
3. longDescription: 2-3 paragraph detailed description
4. tweets: Array of 3 promotional tweets (under 280 chars each)
5. features: Array of 5 key selling points
6. launchAnnouncement: A launch announcement text (2-3 paragraphs)

Make it engaging, professional, and exciting!`;

    try {
      const response = await anthropic.messages.create({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 3000,
        messages: [{
          role: 'user',
          content: prompt
        }]
      });

      const content = response.content[0].text;

      // Try to extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }

      // If no JSON found, return structured response
      return {
        tagline: `${tokenConfig.name} - The Future of Community Tokens`,
        shortDescription: content.substring(0, 200),
        fullContent: content
      };
    } catch (error) {
      console.error('AI Marketing Generation Error:', error);
      throw new Error('Failed to generate marketing content');
    }
  }

  /**
   * Extract token configuration from AI response
   */
  extractTokenConfig(aiResponse) {
    try {
      const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return null;
    } catch (error) {
      return null;
    }
  }
}

module.exports = new AIService();
