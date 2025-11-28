class Listener {
  constructor(playlistsService, mailSender) {
    this._playlistsService = playlistsService;
    this._mailSender = mailSender;

    this.listen = this.listen.bind(this);
  }

  async listen(message, channel) {
    try {
      // Expect message with { playlistId, targetEmail }
      const { playlistId, targetEmail } = JSON.parse(
        message.content.toString()
      );

      // Fetch playlist data shaped as { playlist: { id, name, songs: [...] } }
      const playlistData = await this._playlistsService.getPlaylist(
        playlistId
      );

      // Send email with exported JSON attached
      await this._mailSender.sendEmail(targetEmail, JSON.stringify(playlistData));

      // Acknowledge message on success
      channel.ack(message);
      console.log(`Export processed for playlist ${playlistId}`);
    } catch (error) {
      // Log and reject the message (don't requeue)
      console.error(error);
      try {
        channel.nack(message, false, false);
      } catch (err) {
        console.error("Failed to nack message:", err);
      }
    }
  }
}

module.exports = Listener;
