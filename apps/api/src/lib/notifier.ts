import nodemailer from 'nodemailer';
import { env, isProd } from '../config/env';
import { logger } from './logger';
import { AppError } from '../utils/errors';

const mailer = env.SMTP_URL ? nodemailer.createTransport({
  url: env.SMTP_URL,
  connectionTimeout: 10_000,
  greetingTimeout: 10_000,
  socketTimeout: 30_000,
}) : null;

/** Delivers a one-time code. Add an SMS provider (MSG91, Twilio, ...) in the SMS branch. */
export async function sendOtp(channel: 'EMAIL' | 'SMS', to: string, code: string) {
  if (channel === 'EMAIL' && mailer) {
    try {
      await mailer.sendMail({
        from: env.MAIL_FROM, to,
        subject: 'Your VSP verification code',
        text: `Your VSP verification code is ${code}. It expires in 10 minutes. If you did not request it, ignore this email.`,
      });
    } catch (error) {
      const smtpCode = typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
        ? error.code
        : 'UNKNOWN';
      logger.error({ smtpCode }, 'OTP email delivery failed');
      throw new AppError(503, 'Email delivery failed. Check the Render SMTP settings and try again.');
    }
    return;
  }
  if (!isProd) { logger.info({ to, code }, `DEV ONLY: ${channel} OTP`); return; }
  throw new AppError(503, `${channel === 'SMS' ? 'SMS' : 'Email'} delivery is not configured`);
}
