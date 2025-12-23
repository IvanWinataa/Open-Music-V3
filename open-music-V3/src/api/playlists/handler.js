const InvariantError = require('../../exceptions/InvariantError');

class PlaylistsHandler {
constructor(service, validator, activitiesService, songsService) {
    this._service = service;
    this._validator = validator;
    this._activitiesService = activitiesService;
    this._songsService = songsService;

    this.postPlaylistHandler = this.postPlaylistHandler.bind(this);
    this.getPlaylistsHandler = this.getPlaylistsHandler.bind(this);
    this.deletePlaylistByIdHandler = this.deletePlaylistByIdHandler.bind(this);
    this.postSongToPlaylistHandler = this.postSongToPlaylistHandler.bind(this);
    this.getSongsFromPlaylistHandler = this.getSongsFromPlaylistHandler.bind(this);
    this.deleteSongFromPlaylistHandler = this.deleteSongFromPlaylistHandler.bind(this);
    this.getPlaylistActivitiesHandler = this.getPlaylistActivitiesHandler.bind(this);
    }

async postPlaylistHandler(request, h) {
    this._validator.validatePostPlaylistPayload(request.payload);
    const { name } = request.payload;
    const { id: credentialId } = request.auth.credentials;

    const playlistId = await this._service.addPlaylist({
        name, owner: credentialId,
    });

    const response = h.response({
        status: 'success',
        data: {
        playlistId,
        },
    });
    response.code(201);
    return response;
    }

async getPlaylistsHandler(request) {
    const { id: credentialId } = request.auth.credentials;
    const playlists = await this._service.getPlaylists(credentialId);
    return {
        status: 'success',
        data: {
        playlists,
        },
    };
    }

async deletePlaylistByIdHandler(request) {
    const { id } = request.params;
    const { id: credentialId } = request.auth.credentials;

    await this._service.deletePlaylistById(id, credentialId);

    return {
        status: 'success',
        message: 'Playlist berhasil dihapus',
    };
    }

async postSongToPlaylistHandler(request, h) {
    this._validator.validatePostPlaylistSongPayload(request.payload);
    const { playlistId } = request.params;
    const { songId } = request.payload;
    const { id: userId } = request.auth.credentials;

    await this._songsService.verifySongId(songId);

    await this._service.addSongToPlaylist(playlistId, songId, userId);

    const response = h.response({
        status: 'success',
        message: 'Lagu berhasil ditambahkan ke playlist',
    });
    response.code(201);
    return response;
    }

async getSongsFromPlaylistHandler(request) {
    const { playlistId } = request.params;
    const { id: userId } = request.auth.credentials;

    const playlist = await this._service.getSongsFromPlaylist(playlistId, userId);

    return {
        status: 'success',
        data: {
        playlist,
        },
    };
    }

async deleteSongFromPlaylistHandler(request) {
    this._validator.validateDeletePlaylistSongPayload(request.payload);
    const { playlistId } = request.params;
    const { songId } = request.payload;
    const { id: userId } = request.auth.credentials;

    await this._service.deleteSongFromPlaylist(playlistId, songId, userId);

    return {
        status: 'success',
        message: 'Lagu berhasil dihapus dari playlist',
    };
    }

async getPlaylistActivitiesHandler(request) {
    const { id: playlistId } = request.params;
    const { id: userId } = request.auth.credentials;

    await this._service.verifyPlaylistAccess(playlistId, userId);

    const activities = await this._activitiesService.getActivities(playlistId);

    return {
        status: 'success',
        data: activities,
    };
    }
}

module.exports = PlaylistsHandler;