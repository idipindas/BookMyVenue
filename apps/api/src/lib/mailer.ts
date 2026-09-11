import nodemailer from 'nodemailer';
import { config } from '../config/env';

const transporter = nodemailer.createTransport({
  host: config.SMTP_HOST,
  port: config.SMTP_PORT,
  secure: config.SMTP_PORT === 465,
  auth: { user: config.SMTP_USER, pass: config.SMTP_PASS },
});


export async function sendMail(opts: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  await transporter.sendMail({ from: config.EMAIL_FROM, ...opts });
}

export function verificationEmailHtml(name: string, token: string): string {
  const link = `${config.CLIENT_URL}/auth/verify-email?token=${token}`;
  return `<p>Hi ${name},</p><p>Verify your email: <a href="${link}">${link}</a></p>`;
}

export function resetPasswordEmailHtml(name: string, token: string): string {
  const link = `${config.CLIENT_URL}/auth/reset-password?token=${token}`;
  return `<p>Hi ${name},</p><p>Reset your password: <a href="${link}">${link}</a></p><p>This link expires in 1 hour.</p>`;
}

export function venueApprovedEmailHtml(ownerName: string, venueName: string): string {
  const link = `${config.CLIENT_URL}/owner/venues`;
  return `<p>Hi ${ownerName},</p><p>Great news! Your venue <strong>${venueName}</strong> has been approved and is now live on BookMyVenue.</p><p>Guests can now discover and book your venue. <a href="${link}">View your listings</a></p>`;
}

export function venueRejectedEmailHtml(ownerName: string, venueName: string, note: string): string {
  const link = `${config.CLIENT_URL}/owner/venues`;
  return `<p>Hi ${ownerName},</p><p>Unfortunately, your venue <strong>${venueName}</strong> was not approved at this time.</p><p><strong>Reason:</strong> ${note || 'No reason provided.'}</p><p>You can update your listing and resubmit for review. <a href="${link}">Go to my venues</a></p>`;
}
