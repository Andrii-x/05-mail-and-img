const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');
const nodemailer = require('nodemailer');

const templatePath = path.join(
  __dirname,
  '..',
  'templates',
  'reset-password-email.html',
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

module.exports = sendEmail;