class QueueListener {
  constructor({ playlistRepo, emailService }) {
    this._playlistRepo = playlistRepo;
    this._emailService = emailService;

    this.handleMessage = this.handleMessage.bind(this);
  }

  async handleMessage(message) {
    try {
      const payload = JSON.parse(message.content.toString());
      const { playlistId, targetEmail } = payload;

      const playlistData =
        await this._playlistRepo.fetchPlaylistDetail(playlistId);

      const response = await this._emailService.sendPlaylist(
        targetEmail,
        playlistData
      );

      console.log("Email berhasil dikirim:", response.messageId);
    } catch (error) {
      console.error("Gagal memproses pesan queue");
      console.error(error);
    }
  }
}

module.exports = QueueListener;
