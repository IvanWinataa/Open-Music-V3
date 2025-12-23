class ExportsHandler {
  constructor(service, validator, playlistsService) {
    this._service = service;
    this._validator = validator;
    this._playlistsService = playlistsService;

    this.postExportPlaylistsHandler =
      this.postExportPlaylistsHandler.bind(this);
  }

  async postExportPlaylistsHandler(request, h) {
    this._validator.validateExportPlaylistsPayload(request.payload);

    const { playlistId } = request.params;
    const { targetEmail } = request.payload;
    const { id: credentialId } = request.auth.credentials;

    // 🔴 WAJIB: cek playlist exist
    await this._playlistsService.getPlaylistById(playlistId);

    // 🔴 WAJIB: cek owner / collaborator
    await this._playlistsService.verifyPlaylistAccess(
      playlistId,
      credentialId,
    );

    const message = JSON.stringify({
      playlistId,
      targetEmail,
    });

    await this._service.sendMessage('export:playlists', message);

    return h.response({
      status: 'success',
      message: 'Permintaan Anda sedang kami proses',
    }).code(201);
  }
}

module.exports = ExportsHandler;
