const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const AuthorizationError = require('../../exceptions/AuthorizationError');
const { mapPlaylistToSimpleModel } = require('../../utils');

class PlaylistsService {
  constructor(collaborationService, activitiesService) {
    this._pool = new Pool();
    this._collaborationService = collaborationService;
    this._activitiesService = activitiesService;
  }

  async addPlaylist({ name, owner }) {
    const id = `playlist-${nanoid(16)}`;

    const query = {
      text: 'INSERT INTO playlists VALUES($1, $2, $3) RETURNING id',
      values: [id, name, owner],
    };

    const result = await this._pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError('Playlist gagal ditambahkan');
    }

    return result.rows[0].id;
  }

  async getPlaylists(owner) {
    const query = {
      text: `SELECT p.id, p.name, u.username FROM playlists p
        LEFT JOIN collaborations c ON c.playlist_id = p.id
        LEFT JOIN users u ON u.id = p.owner
        WHERE p.owner = $1 OR c.user_id = $1
        GROUP BY p.id, p.name, u.username`,
      values: [owner],
    };

    const result = await this._pool.query(query);
    return result.rows.map(mapPlaylistToSimpleModel);
  }

  async deletePlaylistById(id, owner) {
    await this.verifyPlaylistOwner(id, owner); 

    const query = {
      text: 'DELETE FROM playlists WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Playlist gagal dihapus. Id tidak ditemukan');
    }
  }

  async addSongToPlaylist(playlistId, songId, userId) {
    await this.verifyPlaylistAccess(playlistId, userId);

    const id = `playlistsong-${nanoid(16)}`;
    const query = {
      text: 'INSERT INTO playlist_songs VALUES($1, $2, $3) RETURNING id',
      values: [id, playlistId, songId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Lagu gagal ditambahkan ke playlist');
    }

    await this._activitiesService.addActivity(playlistId, songId, userId, 'add');
  }

  async getSongsFromPlaylist(playlistId, userId) {
    await this.verifyPlaylistAccess(playlistId, userId);

    const playlistQuery = {
      text: `SELECT p.id, p.name, u.username FROM playlists p
        JOIN users u ON p.owner = u.id
        WHERE p.id = $1`,
      values: [playlistId],
    };
    const playlistResult = await this._pool.query(playlistQuery);

    if (!playlistResult.rows.length) {
      throw new NotFoundError('Playlist tidak ditemukan');
    }

    const songsQuery = {
      text: `SELECT s.id, s.title, s.performer FROM songs s
        JOIN playlist_songs ps ON s.id = ps.song_id
        WHERE ps.playlist_id = $1`,
      values: [playlistId],
    };
    const songsResult = await this._pool.query(songsQuery);

    return {
      ...playlistResult.rows[0],
      songs: songsResult.rows,
    };
  }

  async deleteSongFromPlaylist(playlistId, songId, userId) {
    await this.verifyPlaylistAccess(playlistId, userId);

    const query = {
      text: 'DELETE FROM playlist_songs WHERE playlist_id = $1 AND song_id = $2 RETURNING id',
      values: [playlistId, songId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Lagu gagal dihapus dari playlist. Song Id tidak ditemukan');
    }

    await this._activitiesService.addActivity(playlistId, songId, userId, 'delete');
  }

async verifyPlaylistOwner(playlistId, userId) {
  const query = {
    text: 'SELECT owner FROM playlists WHERE id = $1',
    values: [playlistId],
  };

  const result = await this._pool.query(query);

  if (!result.rows.length) {
    throw new NotFoundError('Playlist tidak ditemukan');
  }

  if (result.rows[0].owner !== userId) {
    throw new AuthorizationError('Anda tidak berhak mengakses playlist ini');
  }
}


async verifyPlaylistAccess(playlistId, userId) {
  try {
    await this.verifyPlaylistOwner(playlistId, userId);
  } catch (error) {
    if (error instanceof NotFoundError) {
      throw error;
    }

    try {
      await this._collaborationService.verifyCollaborator(playlistId, userId);
    } catch {
      throw new AuthorizationError(
        'Anda tidak berhak mengakses playlist ini'
      );
    }
  }
}

async getPlaylistById(id) {
  const query = {
    text: 'SELECT id FROM playlists WHERE id = $1',
    values: [id],
  };

  const result = await this._pool.query(query);

  if (!result.rows.length) {
    throw new NotFoundError('Playlist tidak ditemukan');
  }
}


}

module.exports = PlaylistsService;