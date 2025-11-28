require("dotenv").config();
const amqp = require("amqplib");
const PlaylistsService = require("./PlaylistsService");
const MailSender = require("./MailSender");
const Listener = require("./listener");

const init = async () => {
  try {
    console.log("🚀 Memulai Consumer Service...");
    
    // Validasi environment variables
    if (!process.env.RABBITMQ_SERVER) {
      throw new Error("RABBITMQ_SERVER tidak ditemukan di environment variables");
    }
    
    if (!process.env.SMTP_HOST || !process.env.SMTP_PORT) {
      console.warn("⚠️  Peringatan: SMTP_HOST atau SMTP_PORT tidak ditemukan. Email mungkin tidak dapat dikirim.");
    }
    
    if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
      console.warn("⚠️  Peringatan: SMTP_USER atau SMTP_PASSWORD tidak ditemukan. Email mungkin tidak dapat dikirim.");
    }

    console.log("📦 Menginisialisasi services...");
    const playlistsService = new PlaylistsService();
    const mailSender = new MailSender();
    const listener = new Listener(playlistsService, mailSender);

    console.log(`🔌 Menghubungkan ke RabbitMQ: ${process.env.RABBITMQ_SERVER}`);
    const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
    console.log("✅ Berhasil terhubung ke RabbitMQ");

    const channel = await connection.createChannel();
    console.log("📡 Channel berhasil dibuat");

    await channel.assertQueue("export:playlists", {
      durable: true,
    });
    console.log("✅ Queue 'export:playlists' sudah tersedia");
    
    console.log("👂 Consumer siap menerima pesan...");
    channel.consume(
      "export:playlists",
      (msg) => {
        if (msg) {
          console.log(`📨 Menerima pesan baru dari queue`);
          listener.listen(msg, channel);
        }
      },
      {
        noAck: false,
      }
    );
    
    console.log("✨ Consumer Service berhasil dijalankan dan menunggu pesan!");
  } catch (error) {
    console.error("❌ Error saat menginisialisasi Consumer Service:");
    console.error(error);
    process.exit(1);
  }
};

init();
