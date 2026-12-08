import nodemailer from 'nodemailer'
import 'dotenv/config'

export const mailer = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  secure: Number(process.env.MAIL_PORT) === 465,
  auth: process.env.MAIL_USER ? { user: process.env.MAIL_USER, pass: process.env.MAIL_PASS } : undefined,
})

export async function verstuurMail({ aan, onderwerp, html, tekst, bijlagen = [] }) {
  const testOntvanger = process.env.MAIL_TEST_ONTVANGER
  return mailer.sendMail({
    from: process.env.MAIL_FROM,
    to: testOntvanger || aan,
    subject: testOntvanger ? `[TEST voor ${aan}] ${onderwerp}` : onderwerp,
    html,
    text: tekst,
    attachments: bijlagen,
  })
}
