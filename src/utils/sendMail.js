import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Handlebars from 'handlebars';
import nodemailer from 'nodemailer';

const templatePath = fileURLToPath(
  new URL('../templates/reset-password-email.html', import.meta.url),
);
const templateSource = fs.readFileSync(templatePath, 'utf8');
const renderResetEmail = Handlebars.compile(templateSource);

async function sendEmail({ to, subject, username, resetLink }) {
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });

  return transporter.sendMail({
    from: process.env.SMTP_FROM,
    to,
    subject,
    html: renderResetEmail({ username, resetLink }),
  });
}

export default sendEmail;