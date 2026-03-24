import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../../api';
import { useAuth } from '../../../authContext.jsx';
import Navbar from './pages/Navbar';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout, login, token } = useAuth();

  const [profile, setProfile] = useState(null);
  const [songs, setSongs] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [playlistDetails, setPlaylistDetails] = useState({});
  const [adminUsers, setAdminUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [creating, setCreating] = useState(false);
  const [playlistForm, setPlaylistForm] = useState({ name: '', description: '' });
  const [openedPlaylistId, setOpenedPlaylistId] = useState('');
  const [editingProfile, setEditingProfile] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [streamingSongId, setStreamingSongId] = useState('');
  const [currentSong, setCurrentSong] = useState(null);
  const [audioSource, setAudioSource] = useState('');
  const [playQueue, setPlayQueue] = useState([]);
  const [playQueueIndex, setPlayQueueIndex] = useState(-1);
  const audioRef = useRef(null);
  const [uploadingSong, setUploadingSong] = useState(false);
  const [songUploadForm, setSongUploadForm] = useState({
    title: '',
    artist: '',
    album: '',
    duration: '',
    songFile: null,
  });
  const [profileForm, setProfileForm] = useState({
    username: '',
    email: '',
    avatar: null,
  });

  const userDisplayName = useMemo(() => {
    if (profile?.user?.username) return profile.user.username;
    if (user?.username) return user.username;
    if (user?.email) return user.email;
    return 'User';
  }, [profile, user]);

  const isAdmin = useMemo(() => {
    return profile?.user?.role === 'admin' || user?.role === 'admin';
  }, [profile, user]);

  const userId = useMemo(() => {
    return profile?.user?._id || user?.id || null;
  }, [profile, user]);

  const refreshPlaylistDetails = async (playlistList) => {
    try {
      const responses = await Promise.all(
        playlistList.map((playlist) => api.get(`/playlists/${playlist._id}`))
      );
      const mapped = {};
      responses.forEach((res) => {
        const detailedPlaylist = res?.data?.playlist;
        if (detailedPlaylist?._id) {
          mapped[detailedPlaylist._id] = detailedPlaylist;
        }
      });
      setPlaylistDetails(mapped);
    } catch (err) {
      console.log(err);
    }
  };

  const loadDashboardData = async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const songsEndpoint = query.trim() ? `/songs/search?query=${encodeURIComponent(query.trim())}` : '/songs';
      const [profileRes, songsRes, playlistsRes] = await Promise.all([
        api.get('/profile'),
        api.get(songsEndpoint),
        api.get('/playlists'),
      ]);

      setProfile(profileRes.data);
      setProfileForm({
        username: profileRes.data?.user?.username || '',
        email: profileRes.data?.user?.email || '',
        avatar: null,
      });
      setSongs(songsRes.data.songs || []);
      const playlistList = playlistsRes.data.data || [];
      setPlaylists(playlistList);
      await refreshPlaylistDetails(playlistList);

      if (profileRes.data?.user?.role === 'admin') {
        const usersRes = await api.get('/admin/users');
        setAdminUsers(usersRes.data.users || []);
      } else {
        setAdminUsers([]);
      }
    } catch (err) {
      const status = err?.response?.status;
      const message =
        status === 404 && query.trim()
          ? 'No songs found for your search.'
          : err?.response?.data?.message || 'Failed to load dashboard data.';
      setError(message);
      if (status === 401) {
        logout();
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError('');
    try {
      await api.post('/playlists/create', playlistForm);
      setPlaylistForm({ name: '', description: '' });
      await loadDashboardData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not create playlist');
    } finally {
      setCreating(false);
    }
  };

  const handleAddSongToPlaylist = async (playlistId, songId) => {
    setError('');
    try {
      await api.post(`/playlists/${playlistId}/add/${songId}`);
      await loadDashboardData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not add song to playlist');
    }
  };

  const handleRemoveSongFromPlaylist = async (playlistId, songId) => {
    setError('');
    try {
      await api.post(`/playlists/${playlistId}/remove/${songId}`);
      await loadDashboardData();
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not remove song from playlist');
    }
  };

  const handleDeletePlaylist = async (playlistId) => {
    setError('');
    try {
      await api.delete(`/playlists/${playlistId}`);
      await loadDashboardData(searchQuery);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not delete playlist');
    }
  };

  const handleFavourite = async (songId) => {
    setError('');
    try {
      await api.post(`/songs/${songId}/favourite`);
      await loadDashboardData(searchQuery);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not favourite song');
    }
  };

  const handleUnfavourite = async (songId) => {
    setError('');
    try {
      await api.post(`/songs/${songId}/unfavourite`);
      await loadDashboardData(searchQuery);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not unfavourite song');
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    setError('');
    try {
      const formData = new FormData();
      if (profileForm.username.trim()) formData.append('username', profileForm.username.trim());
      if (profileForm.email.trim()) formData.append('email', profileForm.email.trim());
      if (profileForm.avatar) formData.append('avatar', profileForm.avatar);

      const response = await api.put('/profile/update', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setProfile((prev) => ({ ...prev, user: response.data.user }));
      login(token, {
        id: response.data.user._id,
        username: response.data.user.username,
        email: response.data.user.email,
        role: response.data.user.role,
      });
      setEditingProfile(false);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleSongUpload = async (e) => {
    e.preventDefault();
    setUploadingSong(true);
    setError('');
    try {
      const formData = new FormData();
      formData.append('title', songUploadForm.title.trim());
      formData.append('artist', songUploadForm.artist.trim());
      formData.append('album', songUploadForm.album.trim());
      formData.append('duration', songUploadForm.duration);
      formData.append('song', songUploadForm.songFile);

      await api.post('/admin/songs/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSongUploadForm({
        title: '',
        artist: '',
        album: '',
        duration: '',
        songFile: null,
      });
      await loadDashboardData(searchQuery);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not upload song');
    } finally {
      setUploadingSong(false);
    }
  };

  const songMap = useMemo(() => {
    const map = new Map();
    songs.forEach((song) => {
      map.set(String(song._id), song);
    });
    Object.values(playlistDetails).forEach((playlist) => {
      (playlist?.songs || []).forEach((song) => {
        if (song?._id) map.set(String(song._id), song);
      });
    });
    return map;
  }, [songs, playlistDetails]);

  const startPlayback = async (songId, queue = []) => {
    const normalizedQueue = queue.length ? queue.map((id) => String(id)) : [String(songId)];
    const index = normalizedQueue.findIndex((id) => id === String(songId));
    setPlayQueue(normalizedQueue);
    setPlayQueueIndex(index >= 0 ? index : 0);
    setError('');
    setStreamingSongId(songId);
    try {
      if (audioSource) URL.revokeObjectURL(audioSource);
      const response = await api.get(`/songs/stream/${songId}`, { responseType: 'blob' });
      const url = URL.createObjectURL(response.data);
      setCurrentSong(songMap.get(String(songId)) || null);
      setAudioSource(url);
    } catch (err) {
      setError(err?.response?.data?.message || 'Could not stream song');
      setStreamingSongId('');
      setCurrentSong(null);
      setAudioSource('');
      setPlayQueue([]);
      setPlayQueueIndex(-1);
    }
  };

  const handleStreamSong = async (songId) => {
    const queue = songs.map((song) => String(song._id));
    await startPlayback(songId, queue);
  };

  useEffect(() => {
    if (!audioSource || !audioRef.current) return;

    audioRef.current.load();
    const playPromise = audioRef.current.play();
    if (playPromise?.catch) {
      playPromise.catch(() => {
        setError('Playback was blocked by browser. Press play on the player.');
      });
    }
  }, [audioSource]);

  useEffect(() => {
    return () => {
      if (audioSource) URL.revokeObjectURL(audioSource);
    };
  }, [audioSource]);

  const playNextSong = async () => {
    const nextIndex = playQueueIndex + 1;
    if (nextIndex < 0 || nextIndex >= playQueue.length) return;
    await startPlayback(playQueue[nextIndex], playQueue);
  };

  const favouriteSongIdSet = useMemo(() => {
    const favorites = profile?.user?.favorites || [];
    return new Set(favorites.map((id) => String(id)));
  }, [profile]);

  const favouriteSongs = useMemo(
    () => Array.from(favouriteSongIdSet).map((id) => songMap.get(String(id))).filter(Boolean),
    [favouriteSongIdSet, songMap]
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <Navbar username={userDisplayName} onLogout={handleLogout} />

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 pb-28 lg:grid-cols-3">
        <section className="rounded-xl border border-gray-800 bg-gray-900 p-4">
          <h2 className="mb-3 text-lg font-semibold">Profile</h2>
          {loading ? (
            <p className="text-gray-400">Loading profile...</p>
          ) : (
            <>
              {profile?.user?.avatar && (
                <img
                  src={`${api.defaults.baseURL}${profile.user.avatar}`}
                  alt="Avatar"
                  className="mb-3 h-14 w-14 rounded-full object-cover"
                />
              )}
              <div className="space-y-1 text-sm text-gray-300">
                <p><span className="text-gray-500">Username:</span> {profile?.user?.username || 'N/A'}</p>
                <p><span className="text-gray-500">Email:</span> {profile?.user?.email || 'N/A'}</p>
                <p><span className="text-gray-500">Role:</span> {profile?.user?.role || 'N/A'}</p>
              </div>
              <button
                onClick={() => setEditingProfile((prev) => !prev)}
                className="mt-3 rounded bg-gray-700 px-3 py-1.5 text-xs hover:bg-gray-600"
              >
                {editingProfile ? 'Close Edit' : 'Edit Profile'}
              </button>
              {editingProfile && (
                <form className="mt-3 space-y-2" onSubmit={handleProfileUpdate}>
                  <input
                    type="text"
                    value={profileForm.username}
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, username: e.target.value }))}
                    className="w-full rounded border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                    placeholder="Username"
                  />
                  <input
                    type="email"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, email: e.target.value }))}
                    className="w-full rounded border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                    placeholder="Email"
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProfileForm((prev) => ({ ...prev, avatar: e.target.files?.[0] || null }))}
                    className="w-full rounded border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={updatingProfile}
                    className="rounded bg-blue-600 px-3 py-1.5 text-xs hover:bg-blue-700 disabled:opacity-60"
                  >
                    {updatingProfile ? 'Updating...' : 'Save Profile'}
                  </button>
                </form>
              )}
            </>
          )}
        </section>

        <section className="rounded-xl border border-gray-800 bg-gray-900 p-4 lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold">Create Playlist</h2>
          <form onSubmit={handleCreatePlaylist} className="grid gap-3 md:grid-cols-2">
            <input
              type="text"
              placeholder="Playlist name"
              value={playlistForm.name}
              onChange={(e) => setPlaylistForm((prev) => ({ ...prev, name: e.target.value }))}
              required
              className="rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <input
              type="text"
              placeholder="Description"
              value={playlistForm.description}
              onChange={(e) => setPlaylistForm((prev) => ({ ...prev, description: e.target.value }))}
              className="rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={creating}
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-60"
            >
              {creating ? 'Creating...' : 'Create'}
            </button>
          </form>
          {error && <p className="mt-3 text-sm text-red-400">{error}</p>}
        </section>

        <section className="rounded-xl border border-gray-800 bg-gray-900 p-4 lg:col-span-3">
          <h2 className="mb-3 text-lg font-semibold">Search Songs</h2>
          <form
            className="flex flex-wrap gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              loadDashboardData(searchQuery);
            }}
          >
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, artist, album"
              className="min-w-80 flex-1 rounded-md border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
            />
            <button className="rounded bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700" type="submit">
              Search
            </button>
            <button
              className="rounded bg-gray-700 px-4 py-2 text-sm hover:bg-gray-600"
              type="button"
              onClick={() => {
                setSearchQuery('');
                loadDashboardData('');
              }}
            >
              Reset
            </button>
          </form>
        </section>

        <section className="rounded-xl border border-gray-800 bg-gray-900 p-4 lg:col-span-3">
          <h2 className="mb-3 text-lg font-semibold">Songs</h2>
          {songs.length === 0 ? (
            <p className="text-sm text-gray-400">No songs found.</p>
          ) : (
            <div className="space-y-3">
              {songs.map((song) => (
                <div key={song._id} className="rounded-md border border-gray-800 bg-gray-900/50 p-3">
                  <p className="font-medium">{song.title}</p>
                  <p className="text-sm text-gray-400">{song.artist} - {song.album || 'Unknown album'}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {favouriteSongIdSet.has(String(song._id)) ? (
                      <button
                        onClick={() => handleUnfavourite(song._id)}
                        className="rounded bg-amber-600 px-2 py-1 text-xs hover:bg-amber-700"
                      >
                        Unfavourite
                      </button>
                    ) : (
                      <button
                        onClick={async () => {
                          await handleFavourite(song._id);
                          setOpenedPlaylistId('favourites');
                        }}
                        className="rounded bg-green-600 px-2 py-1 text-xs hover:bg-green-700"
                      >
                        Favourite
                      </button>
                    )}
                    <button
                      onClick={() => handleStreamSong(song._id)}
                      className="rounded bg-sky-600 px-2 py-1 text-xs hover:bg-sky-700"
                    >
                      Play
                    </button>
                    {playlists.map((playlist) => (
                      <button
                        key={`${playlist._id}-${song._id}`}
                        onClick={() => handleAddSongToPlaylist(playlist._id, song._id)}
                        className="rounded bg-indigo-600 px-2 py-1 text-xs hover:bg-indigo-700"
                      >
                        Add to {playlist.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-800 bg-gray-900 p-4 lg:col-span-3">
          <h2 className="mb-3 text-lg font-semibold">Playlists</h2>
          <div className="mb-3 rounded-md border border-gray-800 bg-gray-900/50 p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-medium">Favourite</p>
              <button
                onClick={() =>
                  setOpenedPlaylistId((prev) => (prev === 'favourites' ? '' : 'favourites'))
                }
                className="rounded bg-gray-700 px-2 py-1 text-xs hover:bg-gray-600"
              >
                {openedPlaylistId === 'favourites' ? 'Close' : 'Open'}
              </button>
            </div>
            <p className="text-sm text-gray-400">Your liked songs playlist</p>
            {openedPlaylistId === 'favourites' && (
              <div className="mt-2 space-y-1">
                {favouriteSongs.length === 0 ? (
                  <p className="text-xs text-gray-400">No favourite songs yet.</p>
                ) : (
                  favouriteSongs.map((song) => (
                    <div key={`favourite-song-${song._id}`} className="flex items-center justify-between gap-2">
                      <span className="text-xs text-gray-300">
                        {song.title} - {song.artist}
                      </span>
                      <button
                        onClick={() =>
                          startPlayback(
                            song._id,
                            favouriteSongs.map((favSong) => String(favSong._id))
                          )
                        }
                        className="rounded bg-sky-600 px-2 py-1 text-xs hover:bg-sky-700"
                      >
                        Play
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
          {playlists.length === 0 ? (
            <p className="text-sm text-gray-400">No playlists yet.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {playlists.map((playlist) => (
                <div key={playlist._id} className="rounded-md border border-gray-800 bg-gray-900/50 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">{playlist.name}</p>
                    <button
                      onClick={() =>
                        setOpenedPlaylistId((prev) => (prev === playlist._id ? '' : playlist._id))
                      }
                      className="rounded bg-gray-700 px-2 py-1 text-xs hover:bg-gray-600"
                    >
                      {openedPlaylistId === playlist._id ? 'Close' : 'Open'}
                    </button>
                  </div>
                  <p className="text-sm text-gray-400">{playlist.description || 'No description'}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    By {playlist.createdBy?.username || 'Unknown'}
                  </p>
                  {openedPlaylistId === playlist._id &&
                    Array.isArray(playlistDetails[playlist._id]?.songs) &&
                    playlistDetails[playlist._id].songs.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {playlistDetails[playlist._id].songs.map((song) => (
                        <div key={`${playlist._id}-song-${song._id}`} className="flex items-center justify-between gap-2">
                          <span className="text-xs text-gray-300">
                            {song.title} - {song.artist}
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() =>
                                startPlayback(
                                  song._id,
                                  (playlistDetails[playlist._id].songs || []).map((item) =>
                                    String(item._id)
                                  )
                                )
                              }
                              className="rounded bg-sky-600 px-2 py-1 text-xs hover:bg-sky-700"
                            >
                              Play
                            </button>
                            <button
                              onClick={() => handleRemoveSongFromPlaylist(playlist._id, song._id)}
                              className="rounded bg-red-600 px-2 py-1 text-xs hover:bg-red-700"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {String(playlist.createdBy?._id || '') === String(userId || '') && (
                    <button
                      onClick={() => handleDeletePlaylist(playlist._id)}
                      className="mt-3 rounded bg-red-700 px-3 py-1.5 text-xs hover:bg-red-800"
                    >
                      Delete Playlist
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {isAdmin && (
          <section className="rounded-xl border border-gray-800 bg-gray-900 p-4 lg:col-span-3">
            <h2 className="mb-3 text-lg font-semibold">Admin: Upload Song</h2>
            <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSongUpload}>
              <input
                value={songUploadForm.title}
                onChange={(e) => setSongUploadForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="Title"
                required
                className="rounded border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
              />
              <input
                value={songUploadForm.artist}
                onChange={(e) => setSongUploadForm((prev) => ({ ...prev, artist: e.target.value }))}
                placeholder="Artist"
                required
                className="rounded border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
              />
              <input
                value={songUploadForm.album}
                onChange={(e) => setSongUploadForm((prev) => ({ ...prev, album: e.target.value }))}
                placeholder="Album"
                required
                className="rounded border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="1"
                value={songUploadForm.duration}
                onChange={(e) => setSongUploadForm((prev) => ({ ...prev, duration: e.target.value }))}
                placeholder="Duration (seconds)"
                required
                className="rounded border border-gray-700 bg-gray-800 px-3 py-2 text-sm"
              />
              <input
                type="file"
                accept="audio/*"
                required
                onChange={(e) => setSongUploadForm((prev) => ({ ...prev, songFile: e.target.files?.[0] || null }))}
                className="rounded border border-gray-700 bg-gray-800 px-3 py-2 text-sm md:col-span-2"
              />
              <button
                type="submit"
                disabled={uploadingSong}
                className="rounded bg-purple-600 px-4 py-2 text-sm hover:bg-purple-700 disabled:opacity-60"
              >
                {uploadingSong ? 'Uploading...' : 'Upload Song'}
              </button>
            </form>
          </section>
        )}

        {isAdmin && (
          <section className="rounded-xl border border-gray-800 bg-gray-900 p-4 lg:col-span-3">
            <h2 className="mb-3 text-lg font-semibold">Admin: Users</h2>
            {adminUsers.length === 0 ? (
              <p className="text-sm text-gray-400">No users found.</p>
            ) : (
              <div className="space-y-2">
                {adminUsers.map((u) => (
                  <div key={u._id} className="rounded border border-gray-800 bg-gray-900/40 p-2 text-sm">
                    <span className="font-medium">{u.username}</span> ({u.email}) - {u.role}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      {audioSource && (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-800 bg-gray-900/95 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-6xl flex-col gap-2">
            <p className="text-sm text-gray-300">
              Now playing: <span className="text-white">{currentSong?.title || streamingSongId}</span>
              {currentSong?.artist ? ` - ${currentSong.artist}` : ''}
            </p>
            <audio
              ref={audioRef}
              controls
              src={audioSource}
              onEnded={playNextSong}
              className="w-full"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
