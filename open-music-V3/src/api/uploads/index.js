//
const UploadHandler = require("./handler"); // Import nama class (biasanya singular)
const routes = require("./routes");

module.exports = {
  name: "uploads",
  version: "1.0.0",
  // Pastikan parameter destructuring menggunakan 'albumsService' (jamak) sesuai server.js
  register: async (server, { service, albumsService, validator }) => {
    // ERROR SEBELUMNYA: new UploadsHandler(...) -> Tambahan 's' yang salah
    // PERBAIKAN: Gunakan 'UploadHandler' sesuai variabel require di baris 1
    const uploadHandler = new UploadHandler(service, albumsService, validator);
    server.route(routes(uploadHandler));
  },
};