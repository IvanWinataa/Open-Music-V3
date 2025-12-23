require("dotenv").config();

const amqp = require("amqplib");
const PlaylistRepository = require("./PlaylistsService");
const EmailService = require("./MailsService");
const QueueListener = require("./QueueListener");

const startConsumer = async () => {
  const playlistRepo = new PlaylistRepository();
  const emailService = new EmailService();

  const listener = new QueueListener({
    playlistRepo,
    emailService,
  });

  try {
    const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
    const channel = await connection.createChannel();

    const QUEUE_NAME = "export:playlists";

    await channel.assertQueue(QUEUE_NAME, {
      durable: true,
    });

    channel.consume(QUEUE_NAME, listener.handleMessage, {
      noAck: true,
    });

    console.log(`Consumer aktif, menunggu pesan dari queue "${QUEUE_NAME}"`);
  } catch (err) {
    console.error("Consumer gagal dijalankan");
    console.error(err);
  }
};

startConsumer();
