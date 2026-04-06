import nodemailer from 'nodemailer';
import { env } from '../config/env';
import { logger } from '../config/logger';

function createTransport() {
  if (env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT ?? 587,
      secure: (env.SMTP_PORT ?? 587) === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }

  if (env.NODE_ENV === 'test' || env.NODE_ENV === 'development') {
    // Use ethereal for dev/test — logs URLs but doesn't actually send
    return nodemailer.createTransport({ streamTransport: true, newline: 'unix' });
  }

  // AWS SES via SMTP
  return nodemailer.createTransport({
    host: `email-smtp.${env.AWS_REGION}.amazonaws.com`,
    port: 587,
    auth: {
      user: env.AWS_ACCESS_KEY_ID,
      pass: env.AWS_SECRET_ACCESS_KEY,
    },
  });
}

const transporter = createTransport();

async function sendMail(to: string, subject: string, html: string): Promise<void> {
  try {
    const info = await transporter.sendMail({
      from: `"${env.EMAIL_FROM_NAME}" <${env.EMAIL_FROM}>`,
      to,
      subject,
      html,
    });
    if (env.NODE_ENV !== 'production') {
      logger.info({ messageId: info.messageId }, `Email sent: ${subject}`);
    }
  } catch (err) {
    logger.error({ err, to, subject }, 'Failed to send email');
    // Don't throw — email failures shouldn't crash the request
  }
}

const BASE_URL = env.API_BASE_URL;

export const emailService = {
  async sendEmailVerification(to: string, token: string, firstName: string): Promise<void> {
    const link = `${BASE_URL}/api/v1/auth/verify-email/${token}`;
    await sendMail(
      to,
      'Verify your Hiking Buddy email',
      `
      <h2>Welcome to Hiking Buddy, ${firstName}!</h2>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${link}" style="background:#2d7a4f;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;">
        Verify Email
      </a>
      <p>This link expires in 24 hours.</p>
      <p>If you didn't create an account, you can safely ignore this email.</p>
      `,
    );
  },

  async sendPasswordReset(to: string, token: string, firstName: string): Promise<void> {
    const link = `${env.CLIENT_URL}/reset-password?token=${token}`;
    await sendMail(
      to,
      'Reset your Hiking Buddy password',
      `
      <h2>Hi ${firstName},</h2>
      <p>We received a request to reset your password. Click below to proceed:</p>
      <a href="${link}" style="background:#2d7a4f;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;">
        Reset Password
      </a>
      <p>This link expires in 1 hour. If you didn't request this, please ignore it.</p>
      `,
    );
  },

  async sendWelcome(to: string, firstName: string): Promise<void> {
    await sendMail(
      to,
      'Welcome to Hiking Buddy!',
      `
      <h2>Hi ${firstName}, you're all set! 🥾</h2>
      <p>Your email is verified. Start exploring hikes and finding trail partners.</p>
      <a href="${env.CLIENT_URL}" style="background:#2d7a4f;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;">
        Explore Hikes
      </a>
      `,
    );
  },

  async sendHikeReminder(
    to: string,
    firstName: string,
    hikeTitle: string,
    hikeDate: Date,
  ): Promise<void> {
    await sendMail(
      to,
      `Reminder: "${hikeTitle}" is tomorrow!`,
      `
      <h2>Hi ${firstName},</h2>
      <p>Just a reminder that your hike <strong>${hikeTitle}</strong> is scheduled for
      <strong>${hikeDate.toLocaleDateString()}</strong>.</p>
      <p>Stay safe and have a great hike!</p>
      `,
    );
  },
};
