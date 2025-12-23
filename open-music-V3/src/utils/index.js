const mapAlbumDBToModel = ({
  id,
  name,
  year,
  cover_url,
}) => ({
  id,
  name,
  year: parseInt(year, 10),
  coverUrl: cover_url || null,
});


const mapSongDBToModel = ({
  id,
  title,
  year,
  performer,
  genre,
  duration,
  album_id,
  created_at, 
  updated_at, 
}) => ({
  id,
  title,
  year: parseInt(year, 10),
  performer,
  genre,
  duration: duration === null ? null : parseInt(duration, 10),
  albumId: album_id,
});

const mapSongToSimpleModel = ({
  id,
  title,
  performer,
}) => ({
  id,
  title,
  performer,
});

const mapPlaylistToSimpleModel = ({
  id,
  name,
  username,
}) => ({
  id,
  name,
  username,
});

const mapActivityDBToModel = ({
  username,
  title,
  action,
  time,
}) => ({
  username,
  title,
  action,
  time: new Date(time).toISOString(), 
});


module.exports = {
  mapAlbumDBToModel,
  mapSongDBToModel,
  mapSongToSimpleModel,
  mapPlaylistToSimpleModel,
  mapActivityDBToModel,
};