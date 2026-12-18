import nodemailer, { type Transporter } from 'nodemailer';

let transporter: Transporter | undefined;

function getTransporter() {
 if (transporter) return transporter;
 const user = process.env.SMTP_USER;
 const pass = process.env.SMTP_PASS;
 if (!user || !pass) return null;
 const host = process.env.SMTP_HOST || 'smtp.gmail.com';
 const port = Number(process.env.SMTP_PORT || 465);
 transporter = nodemailer.createTransport({
  host,
  port,
  secure: port === 465,
  auth: { user, pass },
 });
 return transporter;
}

export async function mail(to: string, subject: string, text: string, html?: string) {
 const t = getTransporter();
 const from = process.env.EMAIL_FROM || (process.env.SMTP_USER ? `AFTERHOURS <${process.env.SMTP_USER}>` : '');
 if (!t || !from || !to) return;
 try {
  await t.sendMail({ from, to, subject, text, ...(html ? { html } : {}) });
 } catch (err) {
  console.error('Failed to send email:', err);
 }
}
