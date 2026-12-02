import { Request, Response } from 'express';
import { detectIntent } from '../services/aiOrchestrator';
import { geminiService } from '../services/geminiService';
import { openaiService } from '../services/openaiService';
import { storageService } from '../services/storageService';
import { randomUUID } from 'node:crypto';
import { query } from '../config/database';

export const aiController = {
  detectIntent(req: Request, res: Response): void {
    const { message } = req.body;
    const intent = detectIntent(message || '');
    res.json({ intent });
  },

  listModels(_req: Request, res: Response): void {
    res.json({
      models: [
        { id: 'gpt-4o', provider: 'openai', name: 'GPT-4o', description: 'Most capable OpenAI model', costPer1k: '$0.005' },
        { id: 'gpt-4o-mini', provider: 'openai', name: 'GPT-4o Mini', description: 'Fast and affordable', costPer1k: '$0.00015' },
        { id: 'claude-sonnet-4-5', provider: 'anthropic', name: 'Claude Sonnet', description: 'Best for coding & reasoning', costPer1k: '$0.003' },
        { id: 'claude-haiku-4-5-20251001', provider: 'anthropic', name: 'Claude Haiku', description: 'Fast Claude model', costPer1k: '$0.00025' },
        { id: 'gemini-1.5-pro', provider: 'gemini', name: 'Gemini 1.5 Pro', description: 'Multimodal powerhouse', costPer1k: '$0.00125' },
        { id: 'gemini-1.5-flash', provider: 'gemini', name: 'Gemini 1.5 Flash', description: 'Fast multimodal', costPer1k: '$0.000075' },
      ],
    });
  },

  async generateImage(req: Request, res: Response): Promise<void> {
    const userId = req.userId!;
    const { prompt, style = 'photorealistic', width = 1024, height = 1024 } = req.body;

    // For now use DALL-E (Gemini image gen via API is limited)
    const imageUrl = await openaiService.generateImage(
      `${prompt}. Style: ${style}.`,
      '1024x1024'
    );

    // Save to DB
    const { rows } = await query(
      `INSERT INTO generated_images (id, user_id, prompt, style, url, width, height, model, cost_credits)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'dall-e-3', 10) RETURNING *`,
      [randomUUID(), userId, prompt, style, imageUrl, width, height]
    );

    res.json({ image: rows[0] });
  },

  async analyzeImage(req: Request, res: Response): Promise<void> {
    const { imageBase64, mimeType = 'image/jpeg', prompt = 'Describe this image in detail' } = req.body;
    const analysis = await geminiService.analyzeImage(imageBase64, mimeType, prompt);
    res.json({ analysis });
  },

  async listGeneratedImages(req: Request, res: Response): Promise<void> {
    const { rows } = await query(
      'SELECT * FROM generated_images WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.userId]
    );
    res.json({ images: rows });
  },

  async generateVideo(req: Request, res: Response): Promise<void> {
    const userId = req.userId!;
    const { prompt, type = 'text-to-video', duration = 5 } = req.body;

    // Gemini Veo video generation is asynchronous and gated. We record the
    // request as 'processing' and return immediately; a worker/webhook would
    // later update status + url. This keeps the API contract honest.
    const { rows } = await query(
      `INSERT INTO generated_videos (id, user_id, prompt, type, duration_seconds, model, status, cost_credits)
       VALUES (gen_random_uuid(), $1, $2, $3, $4, 'gemini-veo', 'processing', 50) RETURNING *`,
      [userId, prompt, type, duration]
    );

    res.status(202).json({
      video: rows[0],
      message: 'Video generation started. Poll GET /ai/videos for status updates.',
    });
  },

  async listGeneratedVideos(req: Request, res: Response): Promise<void> {
    const { rows } = await query(
      'SELECT * FROM generated_videos WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.userId]
    );
    res.json({ videos: rows });
  },
};
