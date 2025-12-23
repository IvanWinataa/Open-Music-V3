const { nanoid } = require("nanoid");
const { Pool } = require("pg");

// import exceptions
const InvariantError = require("../../exceptions/InvariantError");
const NotFoundError = require("../../exceptions/NotFoundError");

class LikesService {
  constructor(cacheService) {
    this._pool = new Pool();
    this._cacheService = cacheService;
  }

  // Create like untuk album
  async addAlbumLike(userId, albumId) {
    // Check apakah album ada
    const queryCheckAlbum = {
      text: "SELECT id FROM albums WHERE id = $1",
      values: [albumId],
    };
    const resultCheckAlbum = await this._pool.query(queryCheckAlbum);

    if (!resultCheckAlbum.rows.length) {
      throw new NotFoundError("Album tidak ditemukan");
    }

    // Check apakah user sudah pernah like album ini
    const queryCheckLike = {
      text: "SELECT id FROM user_album_likes WHERE user_id = $1 AND album_id = $2",
      values: [userId, albumId],
    };
    const resultCheckLike = await this._pool.query(queryCheckLike);

    if (resultCheckLike.rows.length > 0) {
      throw new InvariantError("Anda sudah menyukai album ini");
    }

    // Tambah like
    const id = `like-${nanoid(16)}`;
    const query = {
      text: "INSERT INTO user_album_likes VALUES($1, $2, $3) RETURNING id",
      values: [id, userId, albumId],
    };
    const result = await this._pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError("Gagal menyukai album");
    }

    await this._cacheService.delete(`likes:${albumId}`);
  }

  // Delete like untuk album
  async deleteAlbumLike(userId, albumId) {
    const query = {
      text: "DELETE FROM user_album_likes WHERE user_id = $1 AND album_id = $2 RETURNING id",
      values: [userId, albumId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError("Gagal membatalkan like. Like tidak ditemukan");
    }

    await this._cacheService.delete(`likes:${albumId}`);
  }

  // Read jumlah like untuk album
  async getAlbumLikes(albumId) {
    try {
      // Ambil dari cache
      const result = await this._cacheService.get(`likes:${albumId}`);
      return {
        likes: JSON.parse(result),
        isCache: true,
      };
    } catch {
      // Cek album ada atau tidak
      const queryCheck = {
        text: "SELECT id FROM albums WHERE id = $1",
        values: [albumId],
      };
      const resultCheck = await this._pool.query(queryCheck);
      if (!resultCheck.rows.length) {
        throw new NotFoundError("Album tidak ditemukan");
      }

      const query = {
        text: "SELECT COUNT(id) FROM user_album_likes WHERE album_id = $1",
        values: [albumId],
      };
      const result = await this._pool.query(query);
      const likes = parseInt(result.rows[0].count, 10);

      await this._cacheService.set(`likes:${albumId}`, JSON.stringify(likes));

      return {
        likes,
        isCache: false,
      };
    }
  }
}

module.exports = LikesService;
