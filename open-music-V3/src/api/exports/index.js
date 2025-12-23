// src/api/exports/index.js

const ExportHandler = require("./handler");
const routes = require("./routes");

module.exports = {
  name: "exports",
  version: "1.0.0",
  // UBAH 'playlistService' menjadi 'playlistsService' di parameter
  register: async (server, { service, validator, playlistsService }) => {
    const exportHandler = new ExportHandler(
      service,
      validator,
      playlistsService // Pastikan nama variabel ini sesuai
    );
    server.route(routes(exportHandler));
  },
};