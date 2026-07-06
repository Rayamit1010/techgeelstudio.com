import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../utils/logger';

const client = new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY!);

type Message = { role: 'user' | 'assistant' | 'system'; content: string };

interface StreamResult {
  promptTokens: number;
  completionTokens: number;
}

function toGeminiHistory(messages: Message[]) {
  return messages
    .filter((m) => m.role !== 'system')
    .slice(0, -1)
    .map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
}

export const geminiService = {
  async streamChat(
    messages: Message[],
    model = 'gemini-1.5-flash',
    onChunk: (chunk: string) => void
  ): Promise<StreamResult> {
    const genModel = client.getGenerativeModel({ model });
    const lastMessage = messages[messages.length - 1].content;
    const history = toGeminiHistory(messages);

    const chat = genModel.startChat({ history });
    const result = await chat.sendMessageStream(lastMessage);

    let totalTokens = 0;
    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) onChunk(text);
    }

    const finalResponse = await result.response;
    totalTokens = finalResponse.usageMetadata?.totalTokenCount || 0;
    const promptTokens = finalResponse.usageMetadata?.promptTokenCount || 0;
    const completionTokens = totalTokens - promptTokens;

    return { promptTokens, completionTokens };
  },

  async complete(messages: Message[], model = 'gemini-1.5-flash'): Promise<{ content: string; promptTokens: number; completionTokens: number }> {
    const genModel = client.getGenerativeModel({ model });
    const prompt = messages.map((m) => `${m.role}: ${m.content}`).join('\n');
    const result = await genModel.generateContent(prompt);
    const response = result.response;
    return {
      content: response.text(),
      promptTokens: response.usageMetadata?.promptTokenCount || 0,
      completionTokens: response.usageMetadata?.candidatesTokenCount || 0,
    };
  },

  async analyzeImage(imageBase64: string, mimeType: string, prompt: string): Promise<string> {
    const genModel = client.getGenerativeModel({ model: 'gemini-1.5-pro' });
    const result = await genModel.generateContent([
      { inlineData: { data: imageBase64, mimeType } },
      prompt,
    ]);
    return result.response.text();
  },
};

logger.info('Gemini service initialized');
