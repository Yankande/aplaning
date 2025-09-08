import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: 'smtp.hostinger.com',
  port: 465,
  secure: true, // SSL
  auth: {
    user: 'no-reply@aplanning.eu',
    pass: 'Yan0990609946.1',
  },
});

export async function sendMail({
  to,
  subject,
  text,
  html,
  from = 'no-reply@aplanning.eu',
}: {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  from?: string;
}) {
  return transporter.sendMail({
    from,
    to,
    subject,
    text,
    html,
  });
}
