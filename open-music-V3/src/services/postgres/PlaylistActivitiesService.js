const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const { mapActivityDBToModel } = require('../../utils');

class PlaylistActivitiesService {
  constructor() {
    this._pool = new Pool();
  }

  async addActivity(playlistId, songId, userId, action) {
    const id = `activity-${nanoid(16)}`;

    const query = {
      text: 'INSERT INTO playlist_song_activities(id, playlist_id, song_id, user_id, action) VALUES($1, $2, $3, $4, $5) RETURNING id',
      values: [id, playlistId, songId, userId, action],
    };

    await this._pool.query(query);
  }

  async getActivities(playlistId) {
    const query = {
      text: `SELECT u.username, s.title, psa.action, psa.time FROM playlist_song_activities psa
        JOIN users u ON u.id = psa.user_id
        JOIN songs s ON s.id = psa.song_id
        WHERE psa.playlist_id = $1
        ORDER BY psa.time ASC`,
      values: [playlistId],
    };

    const result = await this._pool.query(query);

    return {
      playlistId,
      activities: result.rows.map(mapActivityDBToModel),
    };
  }
}

module.exports = PlaylistActivitiesService;