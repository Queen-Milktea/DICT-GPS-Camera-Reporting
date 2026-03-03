// Use runtime require here to avoid type-resolution issues in constrained environments.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const nodemailer = require('nodemailer');
import { env } from '../config/env';

type SendResult = {
  channel: 'smtp' | 'console';
};

function hasSmtpConfig() {
  return !!(env.SMTP_HOST && env.SMTP_PORT && env.SMTP_USER && env.SMTP_PASS);
}

export async function sendVerificationEmail(email: string, code: string): Promise<SendResult> {
  if (env.EMAIL_MODE === 'console' || !hasSmtpConfig()) {
    console.log(`[EMAIL-VERIFICATION][DEV] ${email} => code: ${code}`);
    return { channel: 'console' };
  }

  const transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: Number(env.SMTP_PORT),
    secure: Number(env.SMTP_PORT) === 465,
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: env.SMTP_FROM || env.SMTP_USER,
    to: email,
    subject: 'Verify your DICT GPS Camera Reporting account',
    text: `Your verification code is: ${code}. It expires in 10 minutes.`,
    html: `<p>Your verification code is: <strong>${code}</strong></p><p>It expires in 10 minutes.</p>`,
  });

  return { channel: 'smtp' };
}
