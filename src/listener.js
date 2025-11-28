class Listener {
  constructor(playlistsService, mailSender) {
    this._playlistsService = playlistsService;
    this._mailSender = mailSender;

    this.listen = this.listen.bind(this);
  }

  async listen(message, channel) {
    try {
      // Expect message with { playlistId, targetEmail }
      const messageContent = message.content.toString();
      console.log(`📋 Isi pesan: ${messageContent}`);
      
      const { playlistId, targetEmail } = JSON.parse(messageContent);

      if (!playlistId || !targetEmail) {
        throw new Error("playlistId atau targetEmail tidak ditemukan dalam pesan");
      }

      console.log(`🎵 Memproses export playlist: ${playlistId}`);
      console.log(`📧 Email tujuan: ${targetEmail}`);

      // Fetch playlist data shaped as { playlist: { id, name, songs: [...] } }
      const playlistData = await this._playlistsService.getPlaylist(
        playlistId
      );
      console.log(`✅ Data playlist berhasil diambil: ${playlistData.playlist?.name || 'N/A'}`);

      // Send email with exported JSON attached
      console.log(`📤 Mengirim email ke ${targetEmail}...`);
      await this._mailSender.sendEmail(targetEmail, JSON.stringify(playlistData));
      console.log(`✅ Email berhasil dikirim ke ${targetEmail}`);

      // Acknowledge message on success
      channel.ack(message);
      console.log(`✅ Export berhasil diproses untuk playlist ${playlistId}`);
    } catch (error) {
      // Log and reject the message (don't requeue)
      console.error("❌ Error saat memproses pesan:");
      console.error("Error details:", error.message);
      console.error("Stack trace:", error.stack);
      try {
        channel.nack(message, false, false);
        console.log("⚠️  Pesan ditolak dan tidak akan di-requeue");
      } catch (err) {
        console.error("❌ Gagal menolak pesan:", err);
      }
    }
  }
}

module.exports = Listener;
