const InvariantError = require('../../exceptions/InvariantError');

const UploadsValidator = {
  validateImageHeaders: (headers) => {
    const contentType = headers['content-type'];

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/jpg',
    ];

    if (!contentType || !allowedTypes.includes(contentType)) {
      throw new InvariantError(
        'Gagal mengunggah sampul. Pastikan file gambar',
      );
    }
  },
};

module.exports = UploadsValidator;
