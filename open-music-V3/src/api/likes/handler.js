class LikeHandler {
constructor(service) {
    this._service = service;
}
  async postAlbumLikeHandler(request, h) {
    const { id: albumId } = request.params;
    const { id: credentialId } = request.auth.credentials;

    await this._service.addAlbumLike(credentialId, albumId);

    const response = h.response({
      status: "success",
      message: "Anda Berhasil Menyukai Album",
    });
    response.code(201);
    return response;
  }

  async deleteAlbumLikeHandler(request, h) {
    const { id: albumId } = request.params;
    const { id: credentialId } = request.auth.credentials;

    await this._service.deleteAlbumLike(credentialId, albumId);

    const response = h.response({
      status: "success",
      message: "Anda Membatalkan Menyukai Album",
    });
    response.code(200);
    return response;
  }

  async getAlbumLikesHandler(request, h) {
    const { id: albumId } = request.params;

    const { likes, isCache } = await this._service.getAlbumLikes(albumId);

    const response = h.response({
      status: "success",
      data: {
        likes,
      },
    });

    if (isCache) {
      response.header("X-Data-Source", "cache");
    }
    response.code(200);
    return response;
  }
}

module.exports = LikeHandler;
