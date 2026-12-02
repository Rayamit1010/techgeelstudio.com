import OpenAI from 'openai';
import { logger } from '../utils/logger';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

type Message = { role: 'user' | 'assistant' | 'system'; content: string };

interface StreamResult {
  promptTokens: number;
  completionTokens: number;
}

export const openaiService = {
  async streamChat(
    messages: Message[],
    model = 'gpt-4o-mini',
    onChunk: (chunk: string) => void
  ): Promise<StreamResult> {
    const stream = await client.chat.completions.create({
      model,
      messages,
      stream: true,
      max_tokens: parseInt(process.env.AI_MAX_TOKENS || '4096'),
    });

    let promptTokens = 0;
    let completionTokens = 0;

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) onChunk(delta);
      if (chunk.usage) {
        promptTokens = chunk.usage.prompt_tokens;
        completionTokens = chunk.usage.completion_tokens;
      }
    }

    return { promptTokens, completionTokens };
  },

  async generateImage(prompt: string, size: '1024x1024' | '1792x1024' | '1024x1792' = '1024x1024'): Promise<string> {
    const response = await client.images.generate({
      model: 'dall-e-3',
      prompt,
      n: 1,
      size,
      quality: 'standard',
    });
    const url = response.data?.[0]?.url;
    if (!url) throw new Error('No image URL in response');
    return url;
  },

  async complete(messages: Message[], model = 'gpt-4o-mini'): Promise<{ content: string; promptTokens: number; completionTokens: number }> {
    const response = await client.chat.completions.create({ model, messages });
    return {
      content: response.choices[0]?.message?.content || '',
      promptTokens: response.usage?.prompt_tokens || 0,
      completionTokens: response.usage?.completion_tokens || 0,
    };
  },
};

logger.info('OpenAI service initialized');
