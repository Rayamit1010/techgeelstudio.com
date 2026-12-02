import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  revokeRefreshToken,
  generateEmailVerificationToken,
  verifyEmailToken,
  generatePasswordResetToken,
  verifyPasswordResetToken,
} from '../services/tokenService';
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendWelcomeEmail,
} from '../services/emailService';
import { AppError } from '../middleware/errorHandler';

export const authController = {
  async register(req: Request, res: Response): Promise<void> {
    const { name, email, password } = req.body;

    const existing = await UserModel.findByEmail(email);
    if (existing) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    const user = await UserModel.create({ name, email, password });
    const verifyToken = await generateEmailVerificationToken(user.id);
    await sendVerificationEmail(user, verifyToken);

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = await generateRefreshToken(user.id);

    res.status(201).json({
      message: 'Account created. Please verify your email.',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      accessToken,
      refreshToken,
    });
  },

  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body;

    const user = await UserModel.findByEmail(email);
    if (!user || !user.password_hash) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    if (!user.is_active) {
      res.status(403).json({ error: 'Account suspended' });
      return;
    }

    const valid = await UserModel.comparePassword(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = await generateRefreshToken(user.id);

    res.json({
      user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar_url: user.avatar_url, is_verified: user.is_verified },
      accessToken,
      refreshToken,
    });
  },

  async googleCallback(req: Request, res: Response): Promise<void> {
    const user = req.user!;
    const accessToken = generateAccessToken(user.id, user.role);
    const refreshToken = await generateRefreshToken(user.id);

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    res.redirect(
      `${frontendUrl}/auth/callback?token=${accessToken}&refresh=${refreshToken}`
    );
  },

  async forgotPassword(req: Request, res: Response): Promise<void> {
    const { email } = req.body;
    const user = await UserModel.findByEmail(email);

    if (user) {
      const resetToken = await generatePasswordResetToken(user.id);
      await sendPasswordResetEmail(user, resetToken);
    }

    // Always respond success to prevent email enumeration
    res.json({ message: 'If that email exists, a reset link was sent.' });
  },

  async resetPassword(req: Request, res: Response): Promise<void> {
    const { token, password } = req.body;
    const userId = await verifyPasswordResetToken(token);

    if (!userId) {
      res.status(400).json({ error: 'Invalid or expired reset token' });
      return;
    }

    await UserModel.updatePassword(userId, password);
    res.json({ message: 'Password updated successfully' });
  },

  async verifyEmail(req: Request, res: Response): Promise<void> {
    const { token } = req.query as { token: string };
    const userId = await verifyEmailToken(token);

    if (!userId) {
      res.status(400).json({ error: 'Invalid or expired verification token' });
      return;
    }

    const user = await UserModel.update(userId, { is_verified: true });
    if (user) await sendWelcomeEmail(user);

    res.json({ message: 'Email verified successfully' });
  },

  async refreshToken(req: Request, res: Response): Promise<void> {
    const { userId, refreshToken } = req.body;

    if (!userId || !refreshToken) {
      res.status(400).json({ error: 'Missing userId or refreshToken' });
      return;
    }

    const valid = await verifyRefreshToken(userId, refreshToken);
    if (!valid) {
      res.status(401).json({ error: 'Invalid refresh token' });
      return;
    }

    const user = await UserModel.findById(userId);
    if (!user || !user.is_active) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    const accessToken = generateAccessToken(user.id, user.role);
    const newRefreshToken = await generateRefreshToken(user.id);

    res.json({ accessToken, refreshToken: newRefreshToken });
  },

  async logout(req: Request, res: Response): Promise<void> {
    if (req.userId) {
      await revokeRefreshToken(req.userId);
    }
    res.json({ message: 'Logged out successfully' });
  },

  async getProfile(req: Request, res: Response): Promise<void> {
    const user = req.user!;
    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      avatar_url: user.avatar_url,
      role: user.role,
      is_verified: user.is_verified,
      created_at: user.created_at,
    });
  },

  async updateProfile(req: Request, res: Response): Promise<void> {
    const { name, avatar_url } = req.body;
    const updated = await UserModel.update(req.userId!, { name, avatar_url });
    if (!updated) {
      throw new AppError('User not found', 404);
    }
    res.json({ id: updated.id, name: updated.name, email: updated.email, avatar_url: updated.avatar_url });
  },
};
