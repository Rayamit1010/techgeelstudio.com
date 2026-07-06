import nodemailer from 'nodemailer';
import { User } from '../types';
import { logger } from '../utils/logger';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.hostinger.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

const FROM = `${process.env.EMAIL_FROM_NAME || 'TechGeekStudio'} <${process.env.EMAIL_FROM_ADDRESS || 'hello@techgeekstudio.com'}>`;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

async function send(to: string, subject: string, html: string): Promise<void> {
  try {
    await transporter.sendMail({ from: FROM, to, subject, html });
    logger.info('Email sent', { to, subject });
  } catch (err) {
    logger.error('Email send failed', { to, subject, error: (err as Error).message });
  }
}

export async function sendVerificationEmail(user: User, token: string): Promise<void> {
  const link = `${FRONTEND_URL}/verify-email?token=${token}`;
  await send(
    user.email,
    'Verify your TechGeekStudio AI account',
    `<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <h2>Welcome to TechGeekStudio AI, ${user.name}!</h2>
      <p>Click the button below to verify your email address:</p>
      <a href="${link}" style="background:#4f46e5;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block">
        Verify Email
      </a>
      <p style="color:#6b7280;margin-top:16px">Link expires in 24 hours.</p>
    </div>`
  );
}

export async function sendPasswordResetEmail(user: User, token: string): Promise<void> {
  const link = `${FRONTEND_URL}/reset-password?token=${token}`;
  await send(
    user.email,
    'Reset your TechGeekStudio AI password',
    `<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <h2>Password Reset Request</h2>
      <p>Click below to reset your password (link expires in 1 hour):</p>
      <a href="${link}" style="background:#4f46e5;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block">
        Reset Password
      </a>
      <p style="color:#6b7280">If you didn't request this, ignore this email.</p>
    </div>`
  );
}

export async function sendWelcomeEmail(user: User): Promise<void> {
  await send(
    user.email,
    'Welcome to TechGeekStudio AI 🚀',
    `<div style="font-family:sans-serif;max-width:600px;margin:0 auto">
      <h2>You're all set, ${user.name}!</h2>
      <p>Your account is verified. Start generating with AI:</p>
      <a href="${FRONTEND_URL}/dashboard" style="background:#4f46e5;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block">
        Go to Dashboard
      </a>
    </div>`
  );
}
