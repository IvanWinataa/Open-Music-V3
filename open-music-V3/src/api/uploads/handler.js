const config = require('../../utils/config'); //

class UploadHandler {
  // 1. Receive 'albumsService' (plural)
  constructor(service, albumsService, validator) {
    this._service = service;
    this._albumsService = albumsService; // 2. Assign to plural property
    this._validator = validator;

    this.postAlbumCoverHandler = this.postAlbumCoverHandler.bind(this);
  }

  async postAlbumCoverHandler(request, h) {
    const { id } = request.params;
    const { cover } = request.payload;

    if (!cover) {
      return h.response({
        status: 'fail',
        message: 'Gagal mengunggah sampul. Mohon sertakan file cover',
      }).code(400);
    }

    this._validator.validateImageHeaders(cover.hapi.headers);

    const filename = await this._service.writeFile(cover, cover.hapi);
    
    // 3. Ensure the path is correct. Usually 'upload' (singular) for the public folder route
    const fileLocation = `http://${process.env.HOST}:${process.env.PORT}/upload/images/${filename}`;

    // 4. Call the service using the plural property name
    await this._albumsService.editAlbumCoverById(id, fileLocation);

    return h.response({
      status: 'success',
      message: 'Sampul berhasil diunggah',
    }).code(201);
  }
}

module.exports = UploadHandler;