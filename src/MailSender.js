const nodemailer = require("nodemailer");

class MailSender {
  constructor() {
    const transporterConfig = {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
    };

    // Only add auth if both user and password are provided
    if (process.env.SMTP_USER && process.env.SMTP_PASSWORD) {
      transporterConfig.auth = {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      };
    }

    this._transporter = nodemailer.createTransport(transporterConfig);
  }

  sendEmail(targetEmail, content) {
    const message = {
      from: "no-reply@openmusic.com",
      to: targetEmail,
      subject: "Hasil Ekspor Playlist",
      text: "Berikut hasil ekspor playlist Anda.",
      attachments: [
        {
          filename: "openmusic.json",
          content,
        },
      ],
    };

    return this._transporter.sendMail(message);
  }
}

module.exports = MailSender;
