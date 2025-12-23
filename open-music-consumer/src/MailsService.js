const nodemailer = require("nodemailer");

class EmailService {
  constructor() {
    this._client = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });
  }

  sendPlaylist(receiverEmail, playlistContent) {
    const mailOptions = {
      from: "OpenMusic Exporter <no-reply@openmusic.local>",
      to: receiverEmail,
      subject: "Hasil Ekspor Playlist",
      text: "File playlist terlampir dalam email ini.",
      attachments: [
        {
          filename: "playlist.json",
          content: JSON.stringify(playlistContent),
        },
      ],
    };

    return this._client.sendMail(mailOptions);
  }
}

module.exports = EmailService;
