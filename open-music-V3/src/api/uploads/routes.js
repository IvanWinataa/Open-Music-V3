const path = require('path');

const routes = (handler) => [
{
  method: 'POST',
  path: '/albums/{id}/covers',
  handler: handler.postAlbumCoverHandler,
  options: {
    auth: 'openmusic_jwt',
    payload: {
      allow: 'multipart/form-data',
      multipart: true,
      maxBytes: 512000, 
      output: 'stream',
    },
  },
}
,
  {
    method: 'GET',
    path: '/uploads/{param*}',
    handler: {
      directory: {
        path: path.resolve(__dirname, 'file'),
      },
    },
  },
];

module.exports = routes;
