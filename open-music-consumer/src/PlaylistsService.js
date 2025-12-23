const { Pool } = require("pg");

class PlaylistRepository {
  constructor() {
    this._db = new Pool();
  }

  async fetchPlaylistDetail(playlistId) {
    const query = {
      text: `
        SELECT 
          p.id AS playlist_id,
          p.name AS playlist_name,
          s.id AS song_id,
          s.title,
          s.performer
        FROM playlists p
        LEFT JOIN playlist_songs ps ON ps.playlist_id = p.id
        LEFT JOIN songs s ON s.id = ps.song_id
        WHERE p.id = $1
      `,
      values: [playlistId],
    };

    const { rows } = await this._db.query(query);

    if (!rows.length) {
      throw new Error("Playlist tidak ditemukan");
    }

    return {
      playlist: {
        id: rows[0].playlist_id,
        name: rows[0].playlist_name,
        songs: rows
          .filter((row) => row.song_id)
          .map((row) => ({
            id: row.song_id,
            title: row.title,
            performer: row.performer,
          })),
      },
    };
  }
}

module.exports = PlaylistRepository;
