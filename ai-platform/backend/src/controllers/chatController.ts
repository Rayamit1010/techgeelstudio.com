import { Request, Response } from 'express';
import { randomUUID } from 'node:crypto';
import { query } from '../config/database';
import { streamResponse, detectIntent } from '../services/aiOrchestrator';
import { creditService } from '../services/creditService';
import { Chat, Message } from '../types';
import { AppError } from '../middleware/errorHandler';

export const chatController = {
  async listChats(req: Request, res: Response): Promise<void> {
    const userId = req.userId!;
    const { page = '1', limit = '20', search } = req.query as Record<string, string>;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const { rows } = await query<Chat>(
      `SELECT c.*, COUNT(m.id) as message_count,
              (SELECT content FROM messages WHERE chat_id = c.id ORDER BY created_at DESC LIMIT 1) as last_message
       FROM chats c
       LEFT JOIN messages m ON m.chat_id = c.id
       WHERE c.user_id = $1 ${search ? "AND c.title ILIKE $4" : ""}
       GROUP BY c.id
       ORDER BY c.is_pinned DESC, c.updated_at DESC
       LIMIT $2 OFFSET $3`,
      search ? [userId, parseInt(limit), offset, `%${search}%`] : [userId, parseInt(limit), offset]
    );

    res.json({ chats: rows, page: parseInt(page), limit: parseInt(limit) });
  },

  async getChat(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const userId = req.userId!;

    const { rows: chatRows } = await query<Chat>(
      'SELECT * FROM chats WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
    if (!chatRows[0]) throw new AppError('Chat not found', 404);

    const { rows: messages } = await query<Message>(
      'SELECT * FROM messages WHERE chat_id = $1 ORDER BY created_at ASC',
      [id]
    );

    res.json({ chat: chatRows[0], messages });
  },

  async createChat(req: Request, res: Response): Promise<void> {
    const userId = req.userId!;
    const { title = 'New Chat', model } = req.body;

    const intent = detectIntent(title);
    const { rows } = await query<Chat>(
      `INSERT INTO chats (id, user_id, title, model_used, provider)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [randomUUID(), userId, title, model || intent.model, intent.provider]
    );

    res.status(201).json({ chat: rows[0] });
  },

  async deleteChat(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const { rowCount } = await query(
      'DELETE FROM chats WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );
    if (!rowCount) throw new AppError('Chat not found', 404);
    res.json({ message: 'Chat deleted' });
  },

  async sendMessage(req: Request, res: Response): Promise<void> {
    const chatId = String(req.params.id);
    const userId = req.userId!;
    const { content, provider, model } = req.body;

    // Verify chat belongs to user
    const { rows: chatRows } = await query<Chat>(
      'SELECT * FROM chats WHERE id = $1 AND user_id = $2',
      [chatId, userId]
    );
    if (!chatRows[0]) throw new AppError('Chat not found', 404);

    // Check credits
    const balance = await creditService.getBalance(userId);
    if (balance < 1) throw new AppError('Insufficient credits', 402, 'INSUFFICIENT_CREDITS');

    // Save user message
    const userMsgId = randomUUID();
    await query(
      `INSERT INTO messages (id, chat_id, role, content) VALUES ($1, $2, 'user', $3)`,
      [userMsgId, chatId, content]
    );

    // Load conversation history (last 20 messages)
    const { rows: history } = await query<Message>(
      'SELECT role, content FROM messages WHERE chat_id = $1 ORDER BY created_at ASC LIMIT 20',
      [chatId]
    );

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const assistantMsgId = randomUUID();
    let fullContent = '';

    await streamResponse({
      userId,
      chatId,
      messages: history.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      provider,
      model,
      onChunk: (chunk) => {
        fullContent += chunk;
        res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
      },
      onDone: async (metadata) => {
        // Save assistant message
        await query(
          `INSERT INTO messages (id, chat_id, role, content, model, provider, prompt_tokens, completion_tokens, total_tokens, cost_usd)
           VALUES ($1, $2, 'assistant', $3, $4, $5, $6, $7, $8, $9)`,
          [
            assistantMsgId, chatId, fullContent,
            metadata.model, metadata.provider,
            metadata.promptTokens, metadata.completionTokens,
            metadata.promptTokens + metadata.completionTokens,
            metadata.costUsd,
          ]
        );

        // Deduct credits
        const credits = creditService.getCreditsForTokens(
          metadata.model,
          metadata.promptTokens + metadata.completionTokens
        );
        await creditService.deductCredits(userId, Math.max(1, credits), `Chat: ${metadata.model}`);

        // Update chat title if first message
        if (history.length <= 1) {
          const shortTitle = content.substring(0, 60);
          await query('UPDATE chats SET title = $1, updated_at = NOW() WHERE id = $2', [shortTitle, chatId]);
        } else {
          await query('UPDATE chats SET updated_at = NOW() WHERE id = $1', [chatId]);
        }

        res.write(`data: ${JSON.stringify({ type: 'done', metadata, messageId: assistantMsgId })}\n\n`);
        res.end();
      },
      onError: (err) => {
        res.write(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`);
        res.end();
      },
    });
  },

  async exportChat(req: Request, res: Response): Promise<void> {
    const { id } = req.params;
    const { rows: messages } = await query<Message>(
      'SELECT * FROM messages WHERE chat_id = $1 ORDER BY created_at ASC',
      [id]
    );

    const markdown = messages
      .map((m) => `**${m.role === 'user' ? 'You' : 'AI'}:**\n\n${m.content}`)
      .join('\n\n---\n\n');

    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="chat-${id}.md"`);
    res.send(markdown);
  },
};
