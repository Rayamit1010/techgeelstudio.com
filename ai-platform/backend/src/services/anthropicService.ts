import Anthropic from '@anthropic-ai/sdk';
import { logger } from '../utils/logger';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

type Message = { role: 'user' | 'assistant' | 'system'; content: string };

interface StreamResult {
  promptTokens: number;
  completionTokens: number;
}

export const anthropicService = {
  async streamChat(
    messages: Message[],
    model = 'claude-sonnet-4-5',
    onChunk: (chunk: string) => void
  ): Promise<StreamResult> {
    const systemMsg = messages.find((m) => m.role === 'system')?.content;
    const chatMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    let promptTokens = 0;
    let completionTokens = 0;

    const stream = await client.messages.stream({
      model,
      max_tokens: parseInt(process.env.AI_MAX_TOKENS || '4096'),
      system: systemMsg,
      messages: chatMessages,
    });

    for await (const event of stream) {
      if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
        onChunk(event.delta.text);
      }
      if (event.type === 'message_delta' && event.usage) {
        completionTokens = event.usage.output_tokens;
      }
      if (event.type === 'message_start' && event.message.usage) {
        promptTokens = event.message.usage.input_tokens;
      }
    }

    return { promptTokens, completionTokens };
  },

  async complete(messages: Message[], model = 'claude-sonnet-4-5'): Promise<{ content: string; promptTokens: number; completionTokens: number }> {
    const systemMsg = messages.find((m) => m.role === 'system')?.content;
    const chatMessages = messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    const response = await client.messages.create({
      model,
      max_tokens: parseInt(process.env.AI_MAX_TOKENS || '4096'),
      system: systemMsg,
      messages: chatMessages,
    });

    return {
      content: (response.content[0] as { type: string; text: string })?.text || '',
      promptTokens: response.usage.input_tokens,
      completionTokens: response.usage.output_tokens,
    };
  },
};

logger.info('Anthropic service initialized');
